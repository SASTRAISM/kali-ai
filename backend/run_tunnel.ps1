@echo off
REM run_tunnel.ps1 - Start backend and ngrok tunnel together
REM Run from: C:\landing_model\backend
REM This script starts the backend on localhost:8000 and exposes it via ngrok tunnel

Write-Output "Starting backend server..."
.venv\Scripts\Activate.ps1

Write-Output "Backend server started on http://127.0.0.1:8000"
Write-Output ""
Write-Output "Starting ngrok tunnel..."
Write-Output "When ngrok starts, copy the HTTPS forwarding URL (e.g., https://abc123.ngrok.io)"
Write-Output "and add it to .env.local on the client PC as: VITE_API_URL=https://abc123.ngrok.io"
Write-Output ""

Start-Job -ScriptBlock {
    Set-Location c:\landing_model\backend
    .venv\Scripts\Activate.ps1
    .venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --log-level info
} -Name "backend_server"

Start-Sleep -Seconds 2

ngrok http 8000

Write-Output ""
Write-Output "ngrok tunnel closed. Backend may still be running."
Write-Output "To stop backend: Stop-Job -Name backend_server"
