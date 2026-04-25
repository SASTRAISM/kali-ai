# Remote Access with Cloudflare Tunnel

This project now uses Cloudflare Tunnel for remote API access. The intended public backend URL is:

- `https://kauverylabs.jetsonsastra.xyz`

## Architecture

- API server: Express running locally on the server PC at `http://127.0.0.1:8000`
- Model runtime: persistent Python worker started by the Express server
- Tunnel: `cloudflared` publishes that local backend through Cloudflare
- Frontend: points to `https://kauverylabs.jetsonsastra.xyz` for API calls

## Server setup

Start the backend:

```powershell
cd backend
if (!(Test-Path .venv)) { python -m venv .venv }
.venv\Scripts\pip.exe install -r requirements.txt
node server.js
```

Run the named Cloudflare tunnel:

```powershell
cd backend
.\run_cloudflare_tunnel.ps1
```

By default the script runs:

```powershell
& 'C:\cloudflared\cloudflared.exe' tunnel run kauverylabs
```

Set `CLOUDFLARE_TUNNEL_NAME` if the tunnel name changes.

## Example cloudflared config

See `cloudflared-config.example.yml` for a sample named-tunnel config that forwards traffic to `http://127.0.0.1:8000`.

## Frontend setup

The frontend already defaults to the production tunnel URL. If you want to make it explicit, set:

```env
VITE_API_URL=https://kauverylabs.jetsonsastra.xyz
```

## CORS

Allow your development and deployed frontend origins in `backend/.env`:

```env
FRONTEND_ORIGINS=http://localhost:5173,https://your-frontend-domain.example
```

## Health checks

Test the local backend on the server:

```bash
curl http://127.0.0.1:8000/health
curl http://127.0.0.1:8000/api/model/summary
```

Test the public endpoint:

```bash
curl https://kauverylabs.jetsonsastra.xyz/health
curl https://kauverylabs.jetsonsastra.xyz/api/model/summary
```

## Troubleshooting

- If `kauverylabs.jetsonsastra.xyz` is down, first verify the backend is healthy on `127.0.0.1:8000`.
- If local health works but the public URL fails, restart `cloudflared` and check tunnel routing in Cloudflare Zero Trust.
- If browser requests are blocked, update `FRONTEND_ORIGINS` so the current frontend origin is allowed by CORS.
- If `/health` works but chat fails, inspect the backend console output for `[python-worker]` errors from the model process.
