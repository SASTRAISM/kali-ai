@echo off
REM Activate virtual environment and run uvicorn using .env values if present
if (Test-Path .venv\Scripts\Activate.ps1) {
    & .venv\Scripts\Activate.ps1
}
$env:BACKEND_HOST = "0.0.0.0"
$env:BACKEND_PORT = "8000"
python -m uvicorn main:app --host $env:BACKEND_HOST --port $env:BACKEND_PORT