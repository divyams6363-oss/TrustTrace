# Setup Guide

## Requirements

- Python 3.10 or newer
- Windows PowerShell
- SQLite (included with Python)

## Install

```powershell
cd "C:\Users\SURESH M D\desktop\TrustTrace"
backend\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
```

## Run development server

```powershell
cd "C:\Users\SURESH M D\desktop\TrustTrace\backend"
python app.py
```

Or:

```powershell
flask --app app run --host 127.0.0.1 --port 5000
```

Set `CORS_ALLOWED_ORIGINS` to a comma-separated list such as
`http://localhost:3000,http://localhost:5173`. The wildcard origin is not recommended for production.

## SQLite

Initialize the database once:

```powershell
python database\setup.py
```

Set `SQLITE_DATABASE_PATH` only when a custom database location is needed.
Never commit `.env` files containing local configuration.

## Deployment

The repository root includes `Dockerfile.backend`, `Dockerfile.frontend`, and
`docker-compose.yml` for a full-stack deployment. Run
`docker compose up --build -d` from the root. The frontend reverse-proxies API
requests to Flask, and SQLite is stored in the `trusttrace_data` Docker volume.
On a hosting provider, choose a platform that supports this Compose setup and
preserves named volumes (or mount persistent storage at `/data`). SQLite data
on an ephemeral filesystem will be lost when the instance is replaced.
