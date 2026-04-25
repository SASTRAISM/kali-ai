# Backend

This folder contains an Express server and a persistent Python worker that load the current `filesfm` checkpoint runtime.

## What it does

- runs a Node/Express API on port `8000` by default
- keeps the Python tokenizer/model runtime behind a long-lived worker process
- exposes the same frontend routes as before
- loads `filesfm/ft_ckpt.pt`, `filesfm/vocab.json`, and `filesfm/merges.txt`

## Start the backend

Install the Node dependency at the repo root once:

```powershell
cd ..
npm install
```

Then prepare the Python environment for the model worker:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
node server.js
```

Or use the helper script:

```powershell
.\run_server.ps1
```

## Quick checks

After startup, test the server on the model host:

```bash
curl http://127.0.0.1:8000/health
curl http://127.0.0.1:8000/api/model/summary
```

For Cloudflare Tunnel setup, see `REMOTE_CLIENT_README.md`.

## CORS

Set `FRONTEND_ORIGINS` in `backend/.env` when you need multiple allowed frontend origins:

```env
FRONTEND_ORIGINS=http://localhost:5173,https://your-frontend-domain.example
```

## Routes

- `GET /health`
- `GET /api/model/summary`
- `POST /api/tokenize`
- `POST /api/chat`

## Important note

If the frontend cannot reach the API, confirm the backend responds at `http://127.0.0.1:8000/health` and that the Cloudflare Tunnel is forwarding traffic correctly.

## Current limitation

The checkpoint still generates locally through Python, so response quality and throughput remain tied to the active GPU and this model's decoding setup.
