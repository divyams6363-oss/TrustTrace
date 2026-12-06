# Member 3 database and account services

This package is isolated from Member 2's Flask scam-detection implementation and
uses only Python's standard library. The database is SQLite; passwords are
PBKDF2-HMAC-SHA256 hashes with per-user random salts. Session tokens are random,
short-lived opaque values; only their SHA-256 digests are stored in SQLite.

## Initialize a local database

From the repository root, run:

```powershell
python database/setup.py
```

By default this creates `instance/trusttrace.db` (the existing `.gitignore`
ignores `instance/`). To select a different path:

```powershell
python database/setup.py --db C:\path\to\trusttrace.db
```

Use the API by passing the same database path to each call:

```python
from backend.member3 import initialize_database, register_user, login_user

database_path = "instance/trusttrace.db"
initialize_database(database_path)
user = register_user(database_path, "person@example.com", "use a long password")
login = login_user(database_path, "person@example.com", "use a long password")
# login.session_token is shown once; do not log it or store it in browser storage.
```

`register_user` returns only public user details. The other authentication
functions are `get_user_for_session(db_path, token)` and
`logout_user(db_path, token)`. `login_user` returns a `LoginResult` with
`session_token` and `user`. Validation, duplicate-account, and authentication
failures raise `ValidationError`, `ConflictError`, and `AuthenticationError`.

Profile and user data methods are exported from `backend.member3`:
`get_profile`, `update_profile`, `create_scam_report`, `list_scam_reports`,
`record_scan`, `list_scan_history`, `update_learning_progress`, and
`get_learning_progress`. Listing methods are scoped to a user and have
validated pagination.

## Member 2 integration

Keep the existing Flask application and scam detector unchanged. Import these
service functions in Member 2's route layer and call them from registration,
login, logout, and account-data routes. Resolve the authenticated user with
`get_user_for_session` before accessing user-owned records. The API functions
accept the database path, then user ID and validated data; they return plain
dictionaries/lists suitable for JSON responses. Translate service exceptions
to the application's existing HTTP error format without returning exception
details or password material.

At login, put the returned token in a cookie configured by the Flask
application with `HttpOnly`, `Secure` in HTTPS deployments, and `SameSite=Lax`
(or stricter where appropriate). Read that cookie on authenticated requests and
pass it to `get_user_for_session`; call `logout_user` and clear the cookie on
logout. Do not put tokens in URLs, logs, or local storage. Flask's
`SECRET_KEY` is separate from this database service and must be provided
through deployment configuration, never committed to source. Add CSRF
protection for cookie-authenticated state-changing routes.

For scan-history integration, after Member 2's detector has produced its
normal result, pass the submitted content, result, verdict and optional
0-to-1 confidence to `record_scan`. This stores history without changing
detection logic.

## Tests

From the repository root:

```powershell
python -m unittest discover -s tests -v
```

Tests use temporary SQLite files and require no third-party packages.
