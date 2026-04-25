import express from 'express'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

loadEnvFile(path.join(__dirname, '.env'))

const backendHost = process.env.BACKEND_HOST || '127.0.0.1'
const backendPort = parsePort(process.env.BACKEND_PORT, 8000)
const frontendOrigins = normalizeOrigins(
  process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN,
)

class HttpError extends Error {
  constructor(statusCode, detail) {
    super(detail)
    this.name = 'HttpError'
    this.statusCode = statusCode
    this.detail = detail
  }
}

class PythonWorkerClient {
  constructor({ cwd, scriptPath, pythonExecutable }) {
    this.cwd = cwd
    this.scriptPath = scriptPath
    this.pythonExecutable = pythonExecutable
    this.child = null
    this.stdoutBuffer = ''
    this.nextRequestId = 1
    this.pending = new Map()
  }

  ensureStarted() {
    if (this.child && !this.child.killed) {
      return
    }

    this.stdoutBuffer = ''
    this.child = spawn(this.pythonExecutable, [this.scriptPath], {
      cwd: this.cwd,
      env: process.env,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    })

    this.child.stdout.setEncoding('utf8')
    this.child.stderr.setEncoding('utf8')

    this.child.stdout.on('data', (chunk) => {
      this.stdoutBuffer += chunk
      this.flushStdoutBuffer()
    })

    this.child.stderr.on('data', (chunk) => {
      process.stderr.write(`[python-worker] ${chunk}`)
    })

    this.child.on('error', (error) => {
      this.rejectPending(
        new HttpError(500, `Failed to start Python worker: ${error.message}`),
      )
      this.child = null
    })

    this.child.on('exit', (code, signal) => {
      const detail =
        code === 0
          ? 'Python worker stopped.'
          : `Python worker exited unexpectedly (${signal || `code ${code}`}).`
      this.rejectPending(new HttpError(500, detail))
      this.child = null
    })
  }

  flushStdoutBuffer() {
    let newlineIndex = this.stdoutBuffer.indexOf('\n')
    while (newlineIndex !== -1) {
      const line = this.stdoutBuffer.slice(0, newlineIndex).trim()
      this.stdoutBuffer = this.stdoutBuffer.slice(newlineIndex + 1)

      if (line) {
        this.handleWorkerMessage(line)
      }

      newlineIndex = this.stdoutBuffer.indexOf('\n')
    }
  }

  handleWorkerMessage(line) {
    let parsed
    try {
      parsed = JSON.parse(line)
    } catch {
      this.rejectPending(new HttpError(500, 'Python worker returned invalid JSON.'))
      return
    }

    const pendingRequest = this.pending.get(String(parsed.id))
    if (!pendingRequest) {
      return
    }

    this.pending.delete(String(parsed.id))

    if (parsed.ok) {
      pendingRequest.resolve(parsed.result)
      return
    }

    pendingRequest.reject(
      new HttpError(
        Number.isInteger(parsed.error?.statusCode) ? parsed.error.statusCode : 500,
        parsed.error?.message || 'Python worker request failed.',
      ),
    )
  }

  rejectPending(error) {
    for (const pendingRequest of this.pending.values()) {
      pendingRequest.reject(error)
    }
    this.pending.clear()
  }

  async request(action, payload = {}) {
    this.ensureStarted()

    if (!this.child || !this.child.stdin.writable) {
      throw new HttpError(500, 'Python worker is not available.')
    }

    const id = String(this.nextRequestId++)
    const message = JSON.stringify({ id, action, payload })

    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })

      this.child.stdin.write(`${message}\n`, 'utf8', (error) => {
        if (!error) {
          return
        }

        this.pending.delete(id)
        reject(new HttpError(500, `Failed to reach Python worker: ${error.message}`))
      })
    })
  }

  shutdown() {
    if (this.child && !this.child.killed) {
      this.child.kill()
    }
  }
}

const workerClient = new PythonWorkerClient({
  cwd: __dirname,
  scriptPath: path.join(__dirname, 'model_worker.py'),
  pythonExecutable: resolvePythonExecutable(__dirname),
})

const app = express()

app.use(express.json({ limit: '1mb' }))
app.use(createCorsMiddleware(frontendOrigins))

app.get('/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.get(
  '/api/model/summary',
  asyncHandler(async (_request, response) => {
    const summary = await workerClient.request('model_summary')
    response.json(summary)
  }),
)

app.post(
  '/api/tokenize',
  asyncHandler(async (request, response) => {
    const text = requireNonEmptyString(request.body?.text, 'text')
    const result = await workerClient.request('tokenize', { text })
    response.json(result)
  }),
)

app.post(
  '/api/chat',
  asyncHandler(async (request, response) => {
    const message = requireNonEmptyString(request.body?.message, 'message')
    const history = validateHistory(request.body?.history)
    const result = await workerClient.request('chat', { message, history })
    response.json(result)
  }),
)

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    response.status(400).json({ detail: 'Invalid JSON body.' })
    return
  }

  const statusCode = error instanceof HttpError ? error.statusCode : 500
  const detail =
    error instanceof HttpError
      ? error.detail
      : error instanceof Error
        ? error.message
        : 'Internal server error.'

  response.status(statusCode).json({ detail })
})

const server = app.listen(backendPort, backendHost, () => {
  console.log(`Express backend listening on http://${backendHost}:${backendPort}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    workerClient.shutdown()
    server.close(() => {
      process.exit(0)
    })
  })
}

function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next)
  }
}

function createCorsMiddleware(allowedOrigins) {
  const allowAll = allowedOrigins.includes('*')
  const allowedOriginSet = new Set(allowedOrigins)

  return (request, response, next) => {
    const origin = request.headers.origin

    if (origin && (allowAll || allowedOriginSet.has(origin))) {
      response.header('Access-Control-Allow-Origin', origin)
      response.header('Vary', 'Origin')
      response.header('Access-Control-Allow-Credentials', 'true')
      response.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
      response.header(
        'Access-Control-Allow-Headers',
        request.headers['access-control-request-headers'] || 'Content-Type',
      )
    }

    if (request.method === 'OPTIONS') {
      response.status(204).end()
      return
    }

    next()
  }
}

function requireNonEmptyString(value, fieldName) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, `${fieldName} must be a non-empty string.`)
  }

  return value.trim()
}

function validateHistory(value) {
  if (value == null) {
    return []
  }

  if (!Array.isArray(value)) {
    throw new HttpError(400, 'history must be an array.')
  }

  return value.map((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new HttpError(400, `history[${index}] must be an object.`)
    }

    const role = item.role
    const content = item.content

    if (!['system', 'user', 'assistant'].includes(role)) {
      throw new HttpError(400, `history[${index}].role is invalid.`)
    }

    if (typeof content !== 'string' || !content.trim()) {
      throw new HttpError(400, `history[${index}].content must be a non-empty string.`)
    }

    return {
      role,
      content: content.trim(),
    }
  })
}

function normalizeOrigins(rawOrigins) {
  if (!rawOrigins) {
    return ['http://localhost:5173']
  }

  if (Array.isArray(rawOrigins)) {
    return rawOrigins.map((origin) => String(origin).trim()).filter(Boolean)
  }

  return String(rawOrigins)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

function parsePort(value, fallback) {
  const port = Number.parseInt(String(value || fallback), 10)
  return Number.isInteger(port) && port > 0 ? port : fallback
}

function resolvePythonExecutable(baseDir) {
  if (process.env.PYTHON_EXECUTABLE) {
    return process.env.PYTHON_EXECUTABLE
  }

  const venvPython = path.join(baseDir, '.venv', 'Scripts', 'python.exe')
  if (existsSync(venvPython)) {
    return venvPython
  }

  return process.platform === 'win32' ? 'python' : 'python3'
}

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return
  }

  const source = readFileSync(filePath, 'utf8')
  for (const rawLine of source.split(/\r?\n/u)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) {
      continue
    }

    const separatorIndex = line.indexOf('=')
    if (separatorIndex === -1) {
      continue
    }

    const key = line.slice(0, separatorIndex).trim()
    const value = line.slice(separatorIndex + 1).trim()

    if (!key || Object.prototype.hasOwnProperty.call(process.env, key)) {
      continue
    }

    process.env[key] = stripQuotes(value)
  }
}

function stripQuotes(value) {
  const quoted =
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))

  return quoted ? value.slice(1, -1) : value
}
