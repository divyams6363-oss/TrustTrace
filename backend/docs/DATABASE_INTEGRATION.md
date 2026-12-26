# SQLite Database Integration

TrustTrace uses SQLite as its only persistent database.

## Configuration

Set `SQLITE_DATABASE_PATH` or use the default:

```text
instance/trusttrace.db
```

Initialize the schema:

```powershell
python database\setup.py
```

## Authentication

Protected endpoints require a TrustTrace session token:

```text
Authorization: Bearer <TrustTrace-session-token>
```

Tokens are stored as SHA-256 digests in `auth_sessions`; only opaque session tokens are returned to the client.

## Tables

The schema includes users, profiles, auth sessions, reports, scan history, learning progress, analyses,
quiz results, and quiz questions. User-owned records are queried with the authenticated user ID.

The existing `users` table stores account status (`active` or `suspended`). Initialization adds
the status column with an `active` default when upgrading an existing database; it does not replace
the users table or its records.

`scam_reports` stores `id`, `user_id`, `category`, `description`,
`suspicious_url`, `created_at`, and `status`, plus the existing incident date and
financial-loss fields. Database initialization adds these columns to existing
SQLite databases and maps the legacy `reviewed` status to `under_review`.

The admin report endpoints require both a valid session and the administrator
role for `divyams2937@gmail.com`; report responses include the report's user ID
for administration but do not expose reporter email addresses or credentials.
Admin user responses select only safe account fields and aggregate counts; they
exclude password hashes, salts, tokens, and quiz answers.
