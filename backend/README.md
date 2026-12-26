# TrustTrace Member 2 Backend

The backend provides local rule-based scam analysis as a Flask REST API. It does not require
paid APIs or external database credentials. Text, URL, digital-arrest, and app analysis run locally.

## Structure

- `app.py` — Flask application factory and existing home/health entry point.
- `config.py` — environment configuration.
- `detection/` — text, URL, digital-arrest, app, scoring, explanation, and recommendation logic.
- `routes/` — Flask blueprints for health, analysis, reports, and history.
- `services/` — validation, authentication, and SQLite-backed database access.
- `utils/` — response formatting and logging helpers.
- `tests/` — pytest unit and API tests.
- `docs/` — setup and integration documentation.

## Windows setup

```powershell
cd "C:\Users\SURESH M D\desktop\TrustTrace"
backend\venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
python backend\app.py
```

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process Bypass` first.
The API runs at `http://127.0.0.1:5000`.

## Run tests

```powershell
cd "C:\Users\SURESH M D\desktop\TrustTrace\backend"
..\backend\venv\Scripts\python.exe -m pytest -q
```

## Production-style run

```powershell
cd "C:\Users\SURESH M D\desktop\TrustTrace\backend"
$env:FLASK_ENV="production"
..\backend\venv\Scripts\gunicorn.exe --bind 0.0.0.0:5000 app:app
```

Never enable `FLASK_DEBUG=1` in production.

## API summary

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend identity |
| GET | `/api/health` | Health and database configuration status |
| POST | `/api/analyze/text` | Text scam analysis |
| POST | `/api/analyze/url` | Heuristic URL analysis |
| POST | `/api/analyze/digital-arrest` | Digital-arrest scam analysis |
| POST | `/api/analyze/app` | App safety assessment |
| POST | `/api/reports` | Save a report (authenticated; database required) |
| GET | `/api/reports` | Get reports (authenticated; database required) |
| GET | `/api/history` | Get user analysis history (authenticated; database required) |
| GET | `/api/admin/summary` | Database-backed dashboard totals (administrator only) |
| GET | `/api/admin/reports` | Search/filter/paginate reports (administrator only) |
| GET | `/api/admin/reports/stats` | Report totals by status (administrator only) |
| GET | `/api/admin/reports/<id>` | Retrieve one report (administrator only) |
| PATCH | `/api/admin/reports/<id>` | Update report status (administrator only) |
| GET | `/api/admin/users` | Search/filter/paginate registered users (administrator only) |
| GET | `/api/admin/users/<id>` | Retrieve safe user details and quiz scores (administrator only) |

See `docs/API_DOCUMENTATION.md` for request and response examples.
