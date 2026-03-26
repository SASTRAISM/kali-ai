# Connecting to External Devices

The backend and frontend run as separate, independent services. Clients (LAN, remote, or external) connect to the backend API directly via HTTP/HTTPS. This guide covers setup for the server machine and client connection instructions.

## Quick Overview

- **Server (this PC):** FastAPI backend listens on `0.0.0.0:8000` (all interfaces, fully separated from frontend).
- **Clients (any device):** Connect to the backend API endpoints via `http://<SERVER_IP>:8000` or securely via `https://<SERVER_DOMAIN>:443` (with reverse proxy).
- **Frontend (optional):** Can run on the same PC as backend or a separate machine/domain.

---

## 1) Server Setup (this PC)

### Install dependencies

```powershell
cd C:\landing_model\backend
if (!(Test-Path .venv)) { python -m venv .venv }
.venv\Scripts\pip.exe install --upgrade pip
.venv\Scripts\pip.exe install -r requirements.txt
```

### Verify checkpoint and GPU

```powershell
.venv\Scripts\python.exe check_env.py
```

### Start the backend

```powershell
.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000
```

Or use the helper script:

```powershell
.\run_server.ps1
```

### Open Windows Firewall (if external access needed)

For internet/external access, open port 8000:

```powershell
# Run as Administrator
netsh advfirewall firewall add rule name="Model Backend" dir=in action=allow protocol=TCP localport=8000
```

### Test the server locally

```bash
curl http://localhost:8000/health
curl http://localhost:8000/api/model/summary
```

---

## 2) Client Connection (LAN, Remote, External)

Clients can connect from any network to `http://<SERVER_IP>:8000`:

### Health check

```bash
curl http://<SERVER_IP>:8000/health
```

Response:
```json
{"status":"ok"}
```

### Model summary

```bash
curl http://<SERVER_IP>:8000/api/model/summary
```

### Chat example (POST)

```bash
curl -X POST "http://<SERVER_IP>:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello","history":[]}'
```

---

## 3) Production / Internet Access (Security-Critical)

**WARNING:** Exposing `0.0.0.0:8000` directly to the internet is **NOT SECURE**. Use the following setup:

### Option A: Reverse Proxy (Recommended)

Use **nginx** or **Caddy** to:
- Proxy requests from `https://<domain>:443` to `http://localhost:8000`
- Provide HTTPS/TLS encryption
- Add rate limiting and basic auth

**Example nginx config:**

```nginx
server {
    listen 443 ssl;
    server_name api.example.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    # Optional: Basic auth
    auth_basic "Restricted";
    auth_basic_user_file /etc/nginx/.htpasswd;
    
    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then restart nginx and clients connect to: `https://api.example.com/health`

### Option B: SSH Tunnel (For Admin/Internal Use)

On client machine:

```bash
ssh -L 8000:localhost:8000 user@server.ip
curl http://localhost:8000/health
```

### Option C: ngrok (Quick Testing Only)

```bash
# Install ngrok
ngrok http 8000

# Public URL is provided, e.g.: https://abc123.ngrok.io
curl https://abc123.ngrok.io/health
```

---

## 4) For AI Agent Automation (Remote PC)

Copy these artifacts to the remote PC:
- `backend/` folder
- `saras_merged_final (1).pt`
- `unified_tokenizer.json`

Agent setup checklist:

```powershell
cd \path\to\backend
python -m venv .venv
.venv\Scripts\pip.exe install --upgrade pip
.venv\Scripts\pip.exe install -r requirements.txt
.venv\Scripts\python.exe check_env.py
.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000
# Open firewall (requires admin)
netsh advfirewall firewall add rule name="Model Backend" dir=in action=allow protocol=TCP localport=8000
```

---

## Performance & Hardware

- **RAM:** Ensure sufficient RAM for the checkpoint (1.5 GB+).
- **GPU:** NVIDIA GPU + CUDA drivers for fast inference. CPU-only will be slow.
- **Network:** For external clients, use HTTPS (reverse proxy) and configure firewall rules appropriately.

---

## Notes

- Backend and frontend are **completely independent** services now.
- Frontend can be deployed separately on another domain/server.
- Clients connect directly to the backend API—no proxying through the frontend.
- Never expose raw `0.0.0.0:8000` on public internet without reverse proxy + auth.
