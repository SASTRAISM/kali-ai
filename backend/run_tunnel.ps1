# run_tunnel.ps1 - Start backend and ngrok tunnel together
# Run from: C:\landing_model\backend
# This script starts the backend on localhost:8000 and exposes it via ngrok tunnel

Write-Output "Starting backend server..."
.venv\Scripts\Activate.ps1

Write-Output "Backend server started on http://127.0.0.1:8000"
Write-Output ""
Write-Output "Starting ngrok tunnel..."
Write-Output "When ngrok starts, copy the HTTPS forwarding URL (e.g., https://abc123.ngrok.io)"
Write-Output "and add it to .env.local on the client PC as: VITE_API_URL=https://abc123.ngrok.io"
Write-Output ""

if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) {
    Write-Error "ngrok is not installed or not in PATH. Install ngrok and re-run this script."
    Write-Error "Install: choco install ngrok OR download from https://ngrok.com/download"
    return
}

Start-Job -ScriptBlock {
    Set-Location D:\landing_site\kali-ai\backend
    .venv\Scripts\Activate.ps1
    .venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --log-level info
} -Name "backend_server"

Start-Sleep -Seconds 2

ngrok http 8000

Write-Output ""
Write-Output "ngrok tunnel closed. Backend may still be running."
Write-Output "To stop backend: Stop-Job -Name backend_server"
