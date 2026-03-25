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
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

## Quick checks

Open these in the browser after startup:

- `http://127.0.0.1:8000/health`
- `http://127.0.0.1:8000/api/model/summary`

## Routes

- `GET /health`
- `GET /api/model/summary`
- `POST /api/tokenize`
- `POST /api/chat`

## Important note

If the frontend shows proxy errors or `ECONNREFUSED 127.0.0.1:8000`, the backend is not running yet or crashed during startup.

## Current limitation

The checkpoint is generating locally, but response quality may still be rough because the model likely needs more tuning around prompt format and decoding behavior.
