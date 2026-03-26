# Backend

This folder contains the local FastAPI server for the website.

## What it does

- loads `saras_merged_final (1).pt`
- loads `unified_tokenizer.json`
- exposes local API routes for the frontend
- runs local text generation for the chat page

## Start the backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
# Backend listens on all interfaces (0.0.0.0)
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

Or use the helper script:

```powershell
.\run_server.ps1
```

## Quick checks

After startup, test the server locally:

```bash
curl http://localhost:8000/health
curl http://localhost:8000/api/model/summary
```

For client connections (LAN, remote, external), see `REMOTE_CLIENT_README.md`.

## Routes

- `GET /health`
- `GET /api/model/summary`
- `POST /api/tokenize`
- `POST /api/chat`

## Important note

If the frontend shows proxy errors or `ECONNREFUSED`, the backend is not running. Confirm it started with `curl http://localhost:8000/health` or check the server terminal.

## Current limitation

The checkpoint is generating locally, but response quality may still be rough because the model may need prompt-format or decoding tuning.
