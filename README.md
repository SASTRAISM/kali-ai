# KALI AI Web

This project is a local website plus a local Python backend that serves your `.pt` model checkpoint.

## Project structure

- `src/`: React + Vite frontend
- `backend/`: FastAPI backend for tokenizer, model loading, and chat inference
- `backend/saras_merged_final (1).pt`: local model checkpoint
- `backend/unified_tokenizer.json`: tokenizer used by the checkpoint

## Requirements

Before starting, make sure you have:

- Node.js installed
- Python 3.11+ installed
- enough RAM for a 1.5 GB PyTorch checkpoint

## Run from scratch

### Option A: Tunnel Setup (Recommended for multi-PC / external access)

For secure, encrypted connection between PCs or external access, use ngrok tunnel:

**On server PC (192.168.91.229):**

1. Install ngrok: https://ngrok.com/download or `choco install ngrok`
2. Authenticate: `ngrok config add-authtoken <token>` (get token from https://dashboard.ngrok.com/auth)
3. Start backend and tunnel:

```powershell
cd backend
.\run_tunnel.ps1
```

Copy the ngrok HTTPS URL (e.g., `https://abc123.ngrok.io`)

**On client PC (this one):**

1. Create `.env.local`:

```
VITE_API_URL=https://abc123.ngrok.io
```

2. Start frontend:

```powershell
npm install
npm run dev
```

See `backend/TUNNEL_SETUP.md` for full details.

---

### Option B: Direct Connection (LAN-only, no tunnel)

For local network only (simpler, no external service needed):

**On server PC:**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

**On client PC (this one):**

```powershell
npm install
npm run dev
```

Frontend will connect to `http://192.168.91.229:8000` by default.

---

### 1. Start the backend

Open a terminal in the project root:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
# Backend runs independently on 0.0.0.0 (all interfaces)
# Frontend and external devices connect via HTTP/HTTPS
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

You should then be able to open:

- `http://127.0.0.1:8000/health`
- `http://127.0.0.1:8000/api/model/summary`
 - `http://127.0.0.1:8000/api/model/summary`

The backend is configured to accept connections from any device (LAN, remote, external). For external access and security, see `backend/REMOTE_CLIENT_README.md` for best practices (reverse proxy, HTTPS, authentication, firewall rules).

### 2. Start the frontend

Open a second terminal in the project root:

```powershell
npm install
npm run dev
```

Vite will start the website, usually on:

- `http://localhost:5173`

The frontend and backend are **independent services**. They can run on the same machine or separately:

- **Same machine:** Frontend proxies `/api/*` to `http://127.0.0.1:8000` (default in `vite.config.ts`)
- **Different machines/external:** Update frontend config to point to the backend's external IP or domain.

For external backend setup, see `backend/REMOTE_CLIENT_README.md`.

## Local usage flow

1. Start the backend first
2. Start the frontend second
3. Open the site in your browser
4. Sign in if needed
5. Open the chat page and send a message

## Common issues

### `Failed to execute 'json' on 'Response': Unexpected end of JSON input`

This usually means the frontend tried to call `/api/chat`, but the backend did not return valid JSON.

Most common cause:

- the backend is not running on `127.0.0.1:8000`

Fix:

```powershell
cd backend
.venv\Scripts\activate
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### `[vite] http proxy error: /api/chat` and `ECONNREFUSED 127.0.0.1:8000`

This means Vite tried to forward the request to the backend, but nothing was listening on port `8000`.

Fix:

- start the backend first
- confirm `http://127.0.0.1:8000/health` opens successfully

### The model responds very slowly

Right now the checkpoint is running locally on CPU unless CUDA is available. A 1.5 GB model can take a long time per reply on CPU.

### The model output looks noisy or low quality

The backend is loading and generating from the checkpoint, but the checkpoint may still need:

- better prompt formatting
- better decoding settings
- the exact original training/inference architecture details

## Useful commands

### Backend

```powershell
cd backend
.venv\Scripts\activate
python -m uvicorn main:app --host 127.0.0.1 --port 8000

# Quick helper (recommended for LAN hosting):
.\run_server.ps1

# Diagnostics (verify checkpoint, tokenizer and GPU):
.venv\Scripts\python.exe check_env.py
```

### Frontend

```powershell
npm run dev
```

## API endpoints

- `GET /health`
- `GET /api/model/summary`
- `POST /api/tokenize`
- `POST /api/chat`

## Notes

- Keep all backend-related work inside `backend/`
- The frontend talks to the backend through the Vite proxy
- If chat fails, check the backend terminal first
