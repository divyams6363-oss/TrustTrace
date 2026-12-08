# Optional Supabase Integration

Supabase is optional for scam detection. Database operations return `503` with an explanatory
response when it is not configured.

## Required environment variables

```text
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Member 3 must provide the URL and project keys. The anon key may be used by server-side auth
verification and database operations that respect RLS. The service-role key is server-only and
must never be sent to frontend code.

## Authentication

Protected endpoints require:

```text
Authorization: Bearer <verified Supabase access token>
```

The backend asks Supabase to verify the token and derives `user_id` from the verified user. A
frontend-supplied user ID is ignored.

## Member 3 table contract

The current implementation expects a `reports` table with these fields:

```text
id
user_id
report_type
result (JSON/JSONB)
created_at
```

Member 3 must confirm the exact schema and RLS policies. The table must enforce or verify:

- users can insert their own reports;
- users can read only their own reports;
- service-role access is never exposed to the browser;
- no plaintext passwords are stored.

No SQL is executed with user-built table or column names.
