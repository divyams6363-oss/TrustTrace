# API Documentation

All JSON responses use `success: true/false`. The request body must be a JSON object.

## GET /

```bash
curl http://127.0.0.1:5000/
```

## GET /api/health

```bash
curl http://127.0.0.1:5000/api/health
```

## POST /api/analyze/text

```bash
curl -X POST http://127.0.0.1:5000/api/analyze/text ^
  -H "Content-Type: application/json" ^
  -d "{\"message\":\"Your bank account will be blocked. Share your OTP immediately.\"}"
```

## POST /api/analyze/url

```bash
curl -X POST http://127.0.0.1:5000/api/analyze/url ^
  -H "Content-Type: application/json" ^
  -d "{\"url\":\"http://sbi-login.example.com/verify.apk\"}"
```

URLs are analyzed locally. TrustTrace does not visit or redirect URLs.

## POST /api/analyze/digital-arrest

```json
{"message":"A cybercrime police officer says an arrest warrant exists and asks for a transfer to a safe account."}
```

## POST /api/analyze/app

```json
{
  "name": "Loan Helper",
  "package_id": "com.example.loan",
  "developer": "Unknown",
  "source": "third_party",
  "description": "Instant loan",
  "permissions": ["READ_SMS", "READ_CONTACTS", "SYSTEM_ALERT_WINDOW"]
}
```

## POST /api/reports

Requires `Authorization: Bearer <TrustTrace-session-token>` and the local SQLite database.

The report form submits multipart fields `category`, `description`,
`suspiciousContact` (optional), `incidentDate`, and `financialLoss` (optional).
URL values are stored as `suspicious_url`; email addresses and phone numbers
are not exposed in the admin report list.

## GET /api/admin/reports

Requires a valid session for the administrator account
`divyams2937@gmail.com`. Optional query filters are `status` (`all`, `pending`,
`under_review`, `resolved`, or `rejected`), `category`, `search`, `page`, and
`limit` (1–100). The response includes the report ID, submitting user ID,
category, description, suspicious URL, submission date, status, incident
details, matching total, pagination metadata, and available categories. It does
not include the reporter's email.

## GET /api/admin/reports/<id>

Requires the same administrator session and returns the selected report's
review fields without private user information.

## GET /api/admin/reports/stats and GET /api/admin/summary

Both endpoints require the same administrator session and return totals
calculated from the configured SQLite database. The summary includes user,
analysis, report, and per-status report counts.

## PATCH /api/admin/reports/<id>

Requires the same administrator session. Update the status with JSON:

```json
{"status":"under_review"}
```

Allowed statuses are `pending`, `under_review`, `resolved`, and `rejected`.
Only the administrator account can access admin report endpoints; other
authenticated accounts receive `403`.

## GET /api/admin/users

Requires the administrator session. Optional query filters are `search`
(matches name or email), `status` (`all`, `active`, or `suspended`), `page`, and
`limit` (1–100). The response contains user ID, full name, email, registration
date, account status, analysis/report counts, and pagination metadata.
Password hashes, salts, iteration counts, and tokens are never selected.

## GET /api/admin/users/<id>

Returns the selected user's safe account fields, analysis/report totals, and
quiz scores. Quiz answer payloads and authentication credentials are excluded.

## GET /api/reports

Requires a TrustTrace bearer token and returns the current user's reports.

## GET /api/history

Requires the same bearer token and reads the same reports table by verified user ID.

## React integration

```javascript
const response = await fetch("/api/analyze/text", {
  method: "POST",
  headers: {"Content-Type": "application/json"},
  body: JSON.stringify({message})
});
const result = await response.json();
```

For protected endpoints, send the TrustTrace session token:

```javascript
headers: {Authorization: `Bearer ${session.token}`}
```

Never send a service-role key from React or put it in `VITE_*` variables.
