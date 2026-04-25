# KALI AI Web

This repo contains the KALI frontend plus a local backend for running the current `filesfm` PyTorch checkpoint.

## Architecture

- `src/`: React + Vite frontend
- `backend/server.js`: Express API server
- `backend/model_worker.py`: Python worker that loads the local model and tokenizer
- `backend/app/`: Python runtime for chat, checkpoint inspection, tokenization, and generation
- `backend/filesfm/ft_ckpt.pt`: local PyTorch checkpoint
- `backend/filesfm/model.py`: GPT/MoE model definition used by the checkpoint
- `backend/filesfm/vocab.json` and `backend/filesfm/merges.txt`: tokenizer files used by the checkpoint

The backend is hybrid on purpose:
- Node/Express handles HTTP and CORS
- Python handles the PyTorch checkpoint and tokenizer runtime

## Requirements

- Node.js
- Python 3.11+
- Enough RAM for the `1.5+ GB` checkpoint
- CUDA-capable GPU recommended if you want faster generation
- CUDA is used automatically when available

## Frontend setup

Install dependencies and start the frontend:

```powershell
npm install
npm run dev
```

The frontend uses `VITE_API_URL` when provided. Otherwise it falls back to the configured default API URL in the client code.

## Backend setup

Install the backend Python environment on the machine that hosts the model:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
```

Then start the Express backend:

```powershell
cd ..
npm run backend
```

Or from inside `backend/`:

```powershell
node server.js
```

Or use the helper:

```powershell
cd backend
.\run_server.ps1
```

## Quick checks

After startup, confirm the backend responds:

- `http://127.0.0.1:8000/health`
- `http://127.0.0.1:8000/api/model/summary`

Available routes:

- `GET /health`
- `GET /api/model/summary`
- `POST /api/tokenize`
- `POST /api/chat`

## Environment

Set allowed frontend origins in `backend/.env` when you need local and deployed clients:

```env
FRONTEND_ORIGINS=http://localhost:5173,https://your-frontend-domain.example
```

If needed, you can also override:

```env
BACKEND_HOST=127.0.0.1
BACKEND_PORT=8000
PYTHON_EXECUTABLE=path\to\python.exe
MODEL_PATH=backend\filesfm\ft_ckpt.pt
VOCAB_PATH=backend\filesfm\vocab.json
MERGES_PATH=backend\filesfm\merges.txt
GENERATION_MAX_NEW_TOKENS=300
GENERATION_TEMPERATURE=0.7
GENERATION_TOP_K=40
GENERATION_REPETITION_PENALTY=1.3
```

## Cloudflare tunnel deployment

Keep the backend local to the server PC and expose it through Cloudflare Tunnel. The production API hostname is:

- `https://kauverylabs.jetsonsastra.xyz`

Cloudflare-specific setup notes live in [backend/REMOTE_CLIENT_README.md](/d:/landing_site/kali-ai/backend/REMOTE_CLIENT_README.md), and the example tunnel config is [backend/cloudflared-config.example.yml](/d:/landing_site/kali-ai/backend/cloudflared-config.example.yml).

## Common issues

If chat requests fail:

- Confirm the backend is healthy at `http://127.0.0.1:8000/health`.
- Confirm the Python worker can import `torch` and `tokenizers` in `backend/.venv`.
- Confirm the checkpoint and tokenizer files exist in `backend/filesfm/` or that your env paths are correct.
- Confirm the frontend is pointing to the expected API origin.

If replies are slow, the model is likely running on CPU. Large checkpoints can take noticeable time per reply without CUDA.
