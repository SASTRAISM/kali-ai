# Connecting to the Local Model Server (client-side)

This file contains exact commands an AI agent or human can run on the server (this PC) and on a remote client PC to either host or connect to the model server.

-- Quick overview --
- Server (this PC): create venv, install deps, run `check_env.py` to verify, then start the server with `run_server.ps1` (binds to `0.0.0.0`).
- Client (remote PC): call the server endpoints (`/health`, `/api/model/summary`, `/api/chat`) or copy the backend and run it locally.

1) Server-side steps (commands an agent can run on this PC)

- Open PowerShell as Administrator.
- Change to repo backend folder and create a venv (if missing) and install requirements:

```powershell
cd C:\landing_model\backend
if (!(Test-Path .venv)) { python -m venv .venv }
.venv\Scripts\pip.exe install --upgrade pip
.venv\Scripts\pip.exe install -r requirements.txt
```

- Run the diagnostics to verify model/tokenizer and torch/CUDA info:

```powershell
.venv\Scripts\python.exe check_env.py
```

- If `check_env.py` reports the model and tokenizer as OK, start the server (LAN binding):

```powershell
.\run_server.ps1
```

- If you prefer to run `uvicorn` directly (no helper script):

```powershell
.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000
```

- Open Windows firewall for the port (if needed):

```powershell
# Run as Administrator
netsh advfirewall firewall add rule name="Local Model Server" dir=in action=allow protocol=TCP localport=8000
```

2) Client-side test commands (from another PC on the same LAN)

- Replace `<SERVER_IP>` with the server machine's LAN IPv4 address.

Health check:

```bash
curl http://<SERVER_IP>:8000/health
```

Model summary:

```bash
curl http://<SERVER_IP>:8000/api/model/summary
```

Chat example (POST):

```bash
curl -X POST "http://<SERVER_IP>:8000/api/chat" -H "Content-Type: application/json" -d '{"message":"Hello","history":[] }'
```

3) If you want an AI agent to fully automate setup on another PC

- Provide the agent with these artifacts (copy to the remote PC): the `backend` folder, the checkpoint `saras_merged_final (1).pt`, and `unified_tokenizer.json`.
- Agent-run checklist (commands to execute on the remote machine):

```powershell
cd \path\to\backend
python -m venv .venv
.venv\Scripts\pip.exe install --upgrade pip
.venv\Scripts\pip.exe install -r requirements.txt
.venv\Scripts\python.exe check_env.py
.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000
# optionally open firewall (requires admin)
netsh advfirewall firewall add rule name="Local Model Server" dir=in action=allow protocol=TCP localport=8000
```

Notes for agents
- If the remote PC is headless, run the above PowerShell commands via an SSH session, WinRM/PowerShell Remoting, or an agent runner.
- Prefer running `uvicorn` with a single worker when loading large checkpoints to avoid memory duplication.

Performance & resources
- The checkpoint is likely large: ensure the host has enough RAM and, for speed, a CUDA-capable GPU with compatible drivers.
- Running on CPU will work but will be slow for generation. If the remote PC has an NVIDIA GPU, install matching CUDA and the GPU-enabled `torch` wheel; otherwise the installed CPU wheel will be used.

Security
- Binding to `0.0.0.0` exposes the server to your LAN. If you need remote access across the internet, use secure tunnels (SSH port forwarding, ngrok, or a VPN) and add authentication/proxying.

If you want, I can now:
- run the installation commands here (requires interactive terminal permissions), or
- prepare a single `agent_commands.ps1` script that an AI agent can run on the remote PC to perform all steps automatically.
