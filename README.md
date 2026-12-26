# TrustTrace

TrustTrace is a scam-awareness site with account registration, local URL/message
analysis, and per-account scan history stored in SQLite.

## Run locally

Start the backend in one terminal:

```powershell
python -m pip install -r backend\requirements.txt
python backend\app.py
```

Start the frontend in another terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). The Vite
development proxy forwards `/api` requests to the backend on port 5000.

## Deploy with Docker Compose

Install Docker with the Compose plugin, then from this folder run:

```powershell
docker compose up --build -d
```

The site will be available at `http://localhost:8080`. Set `WEB_PORT` to use a
different public port. The backend and frontend are served together, so browser
API requests use the same origin. SQLite data is stored in the named
`trusttrace_data` volume and survives container restarts and image rebuilds.
Back up this volume regularly; deleting it permanently deletes stored accounts
and data.

For a public deployment, use a server/platform that supports Docker Compose,
route HTTPS traffic to the frontend service, and keep the `trusttrace_data`
volume persistent. The administrator dashboard is reserved for
`divyams2937@gmail.com`. Detection runs locally and does not require an external
analysis API.
