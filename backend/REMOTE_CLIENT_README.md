# Connecting to External Devices (with Tunnel)

The backend and frontend run as separate, independent services. **For secure, encrypted connection, use ngrok tunnel.** Clients connect via HTTPS tunnel URL instead of direct IP.

## Quick Overview (Tunnel Method)

- **Server (this PC):** FastAPI backend on localhost:8000, exposed via ngrok tunnel
- **Clients (any device):** Connect to tunnel HTTPS URL (e.g., `https://abc123.ngrok.io`)
- **Frontend (optional):** Can run on same PC as backend or separate machine, configured via `.env.local`

For **direct connection** (LAN-only, no tunnel), see the "Old Direct Connection" section at the bottom.

---

## Setup (ngrok Tunnel)

---

## 1) Server PC (192.168.91.229) — Install ngrok & Start Tunnel

### Install ngrok

```powershell
# Option A: Chocolatey (easiest)
choco install ngrok

# Option B: Manual download from https://ngrok.com/download
# Extract and add C:\ngrok to PATH
```

### Create ngrok account & authenticate

1. Sign up (free): https://ngrok.com/
2. Get token: https://dashboard.ngrok.com/auth
3. Run:

```powershell
ngrok config add-authtoken <YOUR_TOKEN>
```

### Install backend dependencies

```powershell
cd d:\landing_site\kali-ai\backend
if (!(Test-Path .venv)) { python -m venv .venv }
.venv\Scripts\pip.exe install --upgrade pip
.venv\Scripts\pip.exe install -r requirements.txt
.venv\Scripts\python.exe check_env.py
```

### Start backend + tunnel (one command)

```powershell
cd d:\landing_site\kali-ai\backend
.\run_tunnel.ps1
```

When ngrok starts, you'll see:
```
Forwarding                     https://abc123def456.ngrok.io -> http://localhost:8000
```

**Copy this HTTPS URL** — you'll use it on the client PC in `.env.local`.

---

## 2) Client PC (This One) — Configure Frontend

### Create `.env.local`

In the project root (`C:\landing_model`), create file `.env.local`:

```
VITE_API_URL=https://abc123def456.ngrok.io
```

(Replace with the actual ngrok URL from step 1)

### Start frontend

```powershell
npm install
npm run dev
```

Frontend now connects to the backend via tunnel (HTTPS, encrypted).

---

## Test Tunnel Connection

From **any device**, test the tunnel:

```bash
curl https://abc123def456.ngrok.io/health
curl https://abc123def456.ngrok.io/api/model/summary
curl -X POST "https://abc123def456.ngrok.io/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello","history":[]}'
```

---

## Notes

- **ngrok URL changes** on each restart (unless you use ngrok Pro for static URLs)
- **Update `.env.local`** with new URL after each ngrok restart
- **Don't commit `.env.local`** to Git (already in `.gitignore`)
- Backend and frontend are **completely independent** services
- Tunnel provides **HTTPS encryption** automatically
- Works across **internet, not just LAN**

---

## Troubleshooting

### "ngrok command not found"
- Install: `choco install ngrok` or download from https://ngrok.com/download

### "Invalid token"
- Get auth token: https://dashboard.ngrok.com/auth
- Run: `ngrok config add-authtoken <token>`

### Frontend still connects to localhost
- Check `.env.local` exists with correct URL
- Run `npm run dev` again
- Check browser console for actual URL being used

### "Connection refused" from client
- Confirm ngrok is running on server PC
- Confirm backend is running
- Test with: `curl https://<URL>/health`

---

## Switching Back to Direct Connection (LAN-only)

To skip tunnel and use direct IP (same LAN):

1. Delete `.env.local`
2. Stop ngrok
3. Frontend will use default `http://192.168.91.229:8000`

---

## Tunnel Cost

- **ngrok free:** Works great, 40 conn/min, dynamic URL per session
- **ngrok pro:** $5/month, static subdomain, better limits
- **Cloudflare Tunnel:** Free alternative (more setup)

---

## For AI Agent Automation on Another PC

Copy to remote PC:
- `backend/` folder
- `saras_merged_final (1).pt`
- `unified_tokenizer.json`

Run on remote:

```powershell
cd \path\to\backend
python -m venv .venv
.venv\Scripts\pip.exe install -r requirements.txt
.\run_tunnel.ps1
```

Get ngrok URL and share it with clients via `.env.local`.
