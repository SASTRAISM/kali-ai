# Activate virtual environment and run the Express backend.
if (Test-Path .venv\Scripts\Activate.ps1) {
    & .venv\Scripts\Activate.ps1
}
$env:BACKEND_HOST = "0.0.0.0"
$env:BACKEND_PORT = "8000"
node server.js
