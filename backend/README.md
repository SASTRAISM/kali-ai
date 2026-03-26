# Backend

This folder contains the FastAPI server that loads the local checkpoint and serves the frontend.

## What it does

- loads `saras_merged_final (1).pt`
- loads `unified_tokenizer.json`
- exposes API routes for the frontend
- runs text generation for the chat page

## Start the backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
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

The checkpoint is generating locally, but response quality may still be rough because the model may need prompt-format or decoding tuning.
