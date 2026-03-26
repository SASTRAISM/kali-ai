# Connecting to External Devices (Cloudflare Tunnel - Production)

The backend and frontend run as separate, independent services. **For production deployment with custom domain, use Cloudflare Tunnel with named tunnels.** Clients connect via HTTPS subdomain (e.g., `https://kauverylabs.jetsonsastra.xyz`).

## Quick Overview (Production Domain Method)

- **Server (this PC):** FastAPI backend on localhost:8000, exposed via Cloudflare Tunnel
- **Domain:** `jetsonsastra.xyz` (with SSL certificate)
- **Subdomain:** `kauverylabs.jetsonsastra.xyz` → backend API
- **Frontend:** Deployed to separate domain, connects to `kauverylabs.jetsonsastra.xyz`
- **Security:** Full HTTPS with your SSL certificate

---

## Setup (Production Domain - kauverylabs.jetsonsastra.xyz)
- **Frontend:** Deployed to separate domain, connects to `kauverylabs.jetsonsastra.xyz`
- **Security:** Full HTTPS with your SSL certificate

---

## Setup (Production Domain - kauverylabs.jetsonsastra.xyz)

---

---

## 1) Prerequisites - Domain Setup

### Ensure your domain is managed by Cloudflare

1. **Sign up/Login to Cloudflare**: https://cloudflare.com
2. **Add your domain**: `jetsonsastra.xyz`
3. **Update nameservers**: Point your domain registrar to Cloudflare nameservers
4. **Verify SSL**: Ensure SSL/TLS encryption is set to "Full (strict)" or higher

### Install cloudflared

```powershell
# Download and install cloudflared
$url='https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe'
$dest='C:\cloudflared\cloudflared.exe'
New-Item -ItemType Directory -Path 'C:\cloudflared' -Force | Out-Null
Invoke-WebRequest -Uri $url -OutFile $dest

# Verify installation
& 'C:\cloudflared\cloudflared.exe' --version
```

---

## 2) Server PC Setup - Create Named Tunnel

### Authenticate with Cloudflare (one-time)

```powershell
# This opens browser for authentication
& 'C:\cloudflared\cloudflared.exe' login
```

### Create the tunnel

```powershell
# Create named tunnel
& 'C:\cloudflared\cloudflared.exe' tunnel create kauverylabs
```

### Configure DNS routing

```powershell
# Route subdomain to tunnel
& 'C:\cloudflared\cloudflared.exe' tunnel route dns kauverylabs kauverylabs.jetsonsastra.xyz
```

### Install backend dependencies

```powershell
cd d:\landing_site\kali-ai\backend
if (!(Test-Path .venv)) { python -m venv .venv }
.venv\Scripts\pip.exe install --upgrade pip
.venv\Scripts\pip.exe install -r requirements.txt
.venv\Scripts\python.exe check_env.py
```

### Start Backend (Terminal 1)

```powershell
cd d:\landing_site\kali-ai\backend
.\.venv\Scripts\Activate.ps1
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --log-level info
```

### Start Cloudflare Tunnel (Terminal 2)


```powershell
# Manually added command - holds good, prefer first //agalzh
& 'C:\cloudflared\cloudflared.exe' tunnel --config C:\cloudflared\config\config.yml --protocol http2 run kauverylabs
```
```powershell
# Run the named tunnel [avoid]
& 'C:\cloudflared\cloudflared.exe' tunnel run kauverylabs
```

**OR use config file (recommended for production):**

```powershell
# Using the config file we created
& 'C:\cloudflared\cloudflared.exe' tunnel --config C:\cloudflared\config\config.yml run kauverylabs
```

---

## 3) Client/Frontend Setup

### Create `.env.local` in frontend project

```
VITE_API_URL=https://kauverylabs.jetsonsastra.xyz
```

### Deploy frontend to your separate domain

The frontend will now connect to `https://kauverylabs.jetsonsastra.xyz` for all API calls.

---

## 4) Test Production Setup

From **any device**, test the subdomain:

```bash
curl https://kauverylabs.jetsonsastra.xyz/health
curl https://kauverylabs.jetsonsastra.xyz/api/model/summary
curl -X POST "https://kauverylabs.jetsonsastra.xyz/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello from production","history":[]}'
```

---

## Notes

- **Subdomain is persistent**: `kauverylabs.jetsonsastra.xyz` stays the same across restarts
- **SSL Certificate**: Uses your domain's SSL certificate automatically
- **Global CDN**: Traffic goes through Cloudflare's global network
- **Production Ready**: Suitable for real deployments
- **Frontend Deployment**: Can be on any domain/hosting service

---

## Troubleshooting

### "cloudflared login" fails
- Ensure you're logged into Cloudflare dashboard
- Try in a real browser environment (not headless)

### DNS not resolving
- Check Cloudflare DNS settings for `kauverylabs.jetsonsastra.xyz`
- Ensure it's a CNAME record pointing to the tunnel
- Wait 5-10 minutes for DNS propagation

### Tunnel not connecting
- Verify backend is running: `curl http://127.0.0.1:8000/health`
- Check tunnel status: `cloudflared tunnel list`
- Restart tunnel: `cloudflared tunnel restart kauverylabs`

### SSL issues
- Ensure domain SSL is properly configured in Cloudflare
- Check SSL/TLS settings are set to "Full (strict)" or higher

---

## Alternative: Quick Tunnel (Development Only)

For testing without domain setup, use quick tunnels:

```powershell
# Start backend first
cd d:\landing_site\kali-ai\backend
.\.venv\Scripts\Activate.ps1
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --log-level info

# In another terminal
& 'C:\cloudflared\cloudflared.exe' tunnel --url http://127.0.0.1:8000
```

This gives temporary URLs like `https://random-name.trycloudflare.com`

---

## For AI Agent Automation

Copy to production server:
- `backend/` folder
- `saras_merged_final (1).pt`
- `unified_tokenizer.json`
- `C:\cloudflared\` folder (with config)

Run on production server:

```powershell
cd \path\to\backend
python -m venv .venv
.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\Activate.ps1
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --log-level info

# In another terminal/session
& 'C:\cloudflared\cloudflared.exe' tunnel --config C:\cloudflared\config\config.yml run kauverylabs
```

The subdomain `https://kauverylabs.jetsonsastra.xyz` will be accessible globally!

### "Invalid token"
- Get auth token: https://dashboard.ngrok.com/auth
- Run: `ngrok config add-authtoken <token>`

### Frontend still connects to localhost
- Check `.env.local` exists with correct URL
- Run `npm run dev` again
### Backend not responding through tunnel
1. Verify backend is running: `curl http://127.0.0.1:8000/health`
2. Check tunnel status: `cloudflared tunnel list`
3. Check tunnel logs: `cloudflared tunnel --config C:\cloudflared\config\config.yml run kauverylabs`
4. Restart tunnel: `cloudflared tunnel restart kauverylabs`
5. Verify DNS: `nslookup kauverylabs.jetsonsastra.xyz`

---

## Direct Connection (LAN-only, no Tunnel)

To use direct IP on same network instead of tunnel:

1. Delete `.env.local`
2. Stop cloudflared
3. Frontend will use default `http://192.168.91.229:8000`

**NOTE:** Direct connection is limited to LAN. For external/remote access, use Cloudflare Tunnel.

---

## Tunnel Features

- **Cloudflare Tunnel (Production):** ✅ Custom domain, ✅ SSL certificate, ✅ Globally accessible, ✅ Persistent URLs, ✅ Enterprise features
- **Quick Tunnel (Development):** ✅ Free, ✅ No setup, ✅ Temporary URLs
- **Direct connection:** Fast LAN-only, no encryption

---

## For AI Agent Automation on Production Server

Copy to production server:
- `backend/` folder
- `saras_merged_final (1).pt`
- `unified_tokenizer.json`
- `C:\cloudflared\` folder (with config and credentials)

Run on production server:

```powershell
# Set up tunnel (one-time)
& 'C:\cloudflared\cloudflared.exe' login
& 'C:\cloudflared\cloudflared.exe' tunnel create kauverylabs
& 'C:\cloudflared\cloudflared.exe' tunnel route dns kauverylabs kauverylabs.jetsonsastra.xyz

# Start services
cd \path\to\backend
python -m venv .venv
.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\Activate.ps1
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --log-level info

# In another terminal/session
& 'C:\cloudflared\cloudflared.exe' tunnel --config C:\cloudflared\config\config.yml run kauverylabs
```

The subdomain `https://kauverylabs.jetsonsastra.xyz` will be accessible globally with your SSL certificate!
