$tunnelName = if ($env:CLOUDFLARE_TUNNEL_NAME) { $env:CLOUDFLARE_TUNNEL_NAME } else { "kauverylabs" }

if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
    Write-Error "cloudflared is not installed or not available in PATH."
    Write-Error "Install it first, then re-run this script."
    exit 1
}

Write-Output "Starting Cloudflare tunnel '$tunnelName'..."
cloudflared tunnel run $tunnelName
