# Tunnel Setup Guide (ngrok)

This guide sets up a secure tunnel between your server and client PCs using **ngrok**. The tunnel encrypts traffic and provides a public URL for external access.

## What is a tunnel?

Instead of a direct HTTP connection, your backend is exposed through an encrypted tunnel service. Benefits:
- ✅ **Encrypted** — HTTPS by default
- ✅ **Firewall-friendly** — no port forwarding needed
- ✅ **External access** — accessible from anywhere
- ✅ **Public URL** — dynamic HTTPS address

## Prerequisites

- ngrok account (free): https://ngrok.com/
- ngrok CLI installed on the **server PC** (192.168.91.229)

## Step 1: Install ngrok on Server PC

### Download & Setup

```powershell
# On the server PC (192.168.91.229)
# Download ngrok from https://ngrok.com/download or via chocolatey:
choco install ngrok

# OR manually:
# 1. Download from https://ngrok.com/download
# 2. Extract to C:\ngrok
# 3. Add C:\ngrok to PATH
```

### Authenticate

```powershell
# Get your auth token from https://dashboard.ngrok.com/auth
ngrok config add-authtoken <YOUR_AUTH_TOKEN>
```

## Step 2: Start Backend & Tunnel (Server PC)

Open **two PowerShell windows** on the server PC:

**Window 1 — Start the backend:**
```powershell
cd C:\landing_model\backend
.\run_server.ps1
# Or manually:
# .venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

**Window 2 — Start the tunnel:**
```powershell
ngrok http 8000
```

This will output something like:
```
ngrok                                       (Ctrl+C to quit)

Session Status                online
Account                       user@example.com
Version                        3.x.x
Region                         us-california
Forwarding                     https://abc123def456.ngrok.io -> http://localhost:8000
Connections                   0/0
```

**Copy the forwarding URL** (e.g., `https://abc123def456.ngrok.io`)

## Step 3: Configure Frontend (Client PC)

Create a `.env.local` file in the project root with the tunnel URL:

```powershell
# In C:\landing_model\.env.local
VITE_API_URL=https://abc123def456.ngrok.io
```

Then start the frontend:

```powershell
npm run dev
```

The frontend will now use the tunnel instead of direct IP.

## Step 4: Test the Tunnel

```bash
curl https://abc123def456.ngrok.io/health
curl https://abc123def456.ngrok.io/api/model/summary
```

---

## Automation Scripts

### Option A: run_tunnel.ps1 (Server PC)

Create `backend/run_tunnel.ps1`:

```powershell
# Start backend and ngrok tunnel together
.venv\Scripts\Activate.ps1
Start-Job -ScriptBlock { .venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 }
Write-Output "Backend started. Starting tunnel..."
ngrok http 8000
```

Run with:
```powershell
.\run_tunnel.ps1
```

### Option B: Persistent Tunnel URL

**Problem:** ngrok gives a new URL each session. For persistent URLs, use **ngrok static subdomains** (requires ngrok Pro).

**Alternative:** Use Cloudflare Tunnel (free, stable) — see `CLOUDFLARE_TUNNEL.md`

---

## Important Notes

- **Tunnel URL changes** every time you restart ngrok (unless you use ngrok pro or Cloudflare)
- **Update `.env.local`** after each ngrok restart with the new URL
- **Keep ngrok running** while using the app
- **Free ngrok accounts** have rate limits; upgrade if needed
- **Secure your .env.local** — don't commit it to Git (already in `.gitignore`)

---

## Switching Back to Direct Connection

To revert to direct IP (for LAN-only):

1. Remove `.env.local` or set `VITE_API_URL=http://192.168.91.229:8000`
2. Stop ngrok
3. Keep the backend running

---

## Troubleshooting

### "ngrok not found"
- Install ngrok via `choco install ngrok` or download from ngrok.com

### "Invalid auth token"
- Get token from https://dashboard.ngrok.com/auth
- Run `ngrok config add-authtoken <token>`

### "Connection refused from client"
- Check ngrok URL in `.env.local` is correct
- Confirm backend is running on server PC
- Test tunnel with `curl https://<URL>/health`

### Frontend still connects to localhost
- Delete `.env` (root level)
- Create/check `.env.local` has `VITE_API_URL=https://...`
- Restart `npm run dev`

