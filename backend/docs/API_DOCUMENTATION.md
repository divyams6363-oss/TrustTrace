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

Requires `Authorization: Bearer <Supabase-access-token>`. Requires the Member 3 reports table.

```json
{"report_type":"text","data":{"risk_score":85,"risk_level":"HIGH"}}
```

Returns `503` with an explicit configuration error if Supabase is unavailable. It never creates
a fake successful database record.

## GET /api/reports

Requires the same bearer token.

## GET /api/history

Requires the same bearer token and reads the same reports table by verified user ID.

## React integration

```javascript
const response = await fetch("http://127.0.0.1:5000/api/analyze/text", {
  method: "POST",
  headers: {"Content-Type": "application/json"},
  body: JSON.stringify({message})
});
const result = await response.json();
```

For protected endpoints, send the Supabase session access token:

```javascript
headers: {Authorization: `Bearer ${session.access_token}`}
```

Never send a service-role key from React or put it in `VITE_*` variables.
