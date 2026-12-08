# Setup Guide

## Requirements

- Python 3.10 or newer
- Windows PowerShell
- An optional Supabase project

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

## Supabase

Add values only to `backend/.env`. Never commit `.env` or expose the service-role key.

## Free deployment

The backend can be deployed on a free hosting tier that supports Python/Flask and Gunicorn.
Platform-specific free allowances and build minutes change over time, so verify current limits.
A common start command is:

```text
gunicorn --bind 0.0.0.0:$PORT app:app
```

Supabase's free tier has database, bandwidth, API, and auth limits that vary by plan. Review
the current limits on the official Supabase pricing page before a public demo.
