# KALI AI Web

This repo contains a React frontend and a FastAPI backend for the local model. The frontend now targets the Cloudflare Tunnel endpoint `https://kauverylabs.jetsonsastra.xyz` for API traffic by default.

## Project structure

- `src/`: React + Vite frontend
- `backend/`: FastAPI backend, model runtime, and deployment helpers
- `backend/saras_merged_final (1).pt`: local model checkpoint
- `backend/unified_tokenizer.json`: tokenizer used by the checkpoint

## Requirements

- Node.js
- Python 3.11+
- Enough RAM for the 1.5 GB PyTorch checkpoint

## Frontend setup

Install dependencies and start the frontend:

```powershell
npm install
npm run dev
```

The frontend calls `https://kauverylabs.jetsonsastra.xyz` by default. To override that for a different environment, create `.env.local`:

```env
VITE_API_URL=https://kauverylabs.jetsonsastra.xyz
```

## Backend setup

Start the FastAPI server on the machine that hosts the model:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Or use the helper:

```powershell
cd backend
.\run_server.ps1
```

Quick checks:

- `http://127.0.0.1:8000/health`
- `http://127.0.0.1:8000/api/model/summary`

## Cloudflare tunnel deployment

Keep the backend local to the server PC and expose it through Cloudflare Tunnel. The production API hostname is:

- `https://kauverylabs.jetsonsastra.xyz`

Cloudflare-specific setup notes and example files live in [backend/REMOTE_CLIENT_README.md](/c:/landing_model/backend/REMOTE_CLIENT_README.md) and [backend/cloudflared-config.example.yml](/c:/landing_model/backend/cloudflared-config.example.yml).

## Backend CORS

Use `FRONTEND_ORIGINS` in `backend/.env` as a comma-separated list when you need both localhost development and a deployed frontend origin:

```env
FRONTEND_ORIGINS=http://localhost:5173,https://your-frontend-domain.example
```

## Common issues

If chat requests fail:

- Confirm the backend is healthy at `http://127.0.0.1:8000/health` on the server machine.
- Confirm the Cloudflare Tunnel is running and mapped to `kauverylabs.jetsonsastra.xyz`.
- Confirm the frontend is pointing to the expected API origin in `.env.local`.

If the model is slow, it is likely running on CPU. Large checkpoints can take noticeable time per reply without CUDA.
