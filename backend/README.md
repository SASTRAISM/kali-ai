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
# For LAN access (other PCs can connect), bind to 0.0.0.0
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

## Quick checks

Open these in the browser (or from another PC using your machine IP) after startup:

- `http://<HOST_IP>:8000/health`
- `http://<HOST_IP>:8000/api/model/summary`

## Routes

- `GET /health`
- `GET /api/model/summary`
- `POST /api/tokenize`
- `POST /api/chat`

## Important note

If the frontend shows proxy errors or `ECONNREFUSED`, the backend is not running yet, is bound to `127.0.0.1`, or crashed during startup. To allow LAN access, bind to `0.0.0.0` and open your firewall for the port.

## Current limitation

The checkpoint is generating locally, but response quality may still be rough because the model may need prompt-format or decoding tuning.
