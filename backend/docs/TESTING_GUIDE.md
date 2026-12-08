# Testing Guide

## Run all tests

```powershell
cd "C:\Users\SURESH M D\desktop\TrustTrace\backend"
..\backend\venv\Scripts\python.exe -m pytest -q
```

For a single file:

```powershell
..\backend\venv\Scripts\python.exe -m pytest tests\test_text_detection.py -q
```

## Covered behavior

Tests cover:

- home and health endpoints;
- suspicious and safe text;
- negated safety language;
- suspicious, invalid, and private-network URLs;
- digital-arrest and normal government text;
- app permissions;
- missing fields and invalid content types;
- database and authentication configuration failures;
- report and history behavior.

Tests use no paid API and no real Supabase credentials. Optional integrations can be mocked at
the service boundary.

## Manual API testing

Use Postman or curl. Send `Content-Type: application/json`, keep requests below the configured
payload limit, and test both success and missing-field responses.
