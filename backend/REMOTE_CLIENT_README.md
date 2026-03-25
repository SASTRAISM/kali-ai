# Connecting to the Local Model Server (client-side)

This file explains how to connect from another PC to the machine running the model server.

Prerequisites on the client PC
- Any HTTP client (`curl`, Postman, a browser, or your frontend app).

Steps
1. Find the server machine IP on the LAN (run `ipconfig` on Windows and note the IPv4 address).
2. Ensure the server machine has the backend running and bound to `0.0.0.0` (see server's `backend/.env`).
3. From the client PC test the health endpoint:

```bash
curl http://<SERVER_IP>:8000/health
```

You should see:

```json
{"status":"ok"}
```

4. Get model summary:

```bash
curl http://<SERVER_IP>:8000/api/model/summary
```

5. Chat example (POST):

```bash
curl -X POST "http://<SERVER_IP>:8000/api/chat" -H "Content-Type: application/json" -d "{\"message\":\"Hello\",\"history\":[] }"
```

Notes for firewall and connectivity
- If the client cannot reach the server, open TCP port `8000` on the server machine firewall.
- On Windows, run as Administrator on the server machine:

```powershell
netsh advfirewall firewall add rule name="Local Model Server" dir=in action=allow protocol=TCP localport=8000
```

Optional: run the model server on the client PC instead
- If you prefer to run the model locally on the client PC (instead of calling the server), copy the `backend` folder and the checkpoint + tokenizer files (`saras_merged_final (1).pt`, `unified_tokenizer.json`) to that machine, then follow the `backend/README.md` steps to install dependencies and start the server locally.

Performance note
- Running without a CUDA GPU will use CPU and be very slow for large models. For acceptable latency, use a machine with a suitable GPU and CUDA drivers.
