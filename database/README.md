# TrustTrace Database

Member 3's local database is SQLite and requires no third-party packages.
`schema.sql` defines the tables and constraints; `setup.py` creates the default
database at `instance/trusttrace.db`:

```powershell
python database/setup.py
```

Choose another path with `python database/setup.py --db C:\path\to\trusttrace.db`.
The generated default location is ignored by Git. Initialization is safe to
repeat and creates missing tables/indexes without replacing existing data.

## Tables

- `users`: unique case-insensitive email and salted password hash material.
- `user_profiles`: one profile per account, deleted with its user.
- `auth_sessions`: expiring session-token digests, deleted with their user.
- `scam_reports`: user-submitted scam reports, with optional HTTP(S) source URL.
- `scan_history`: detector input and result per user, with optional 0-to-1 confidence.
- `learning_progress`: one progress row per user and course.

Foreign keys use cascading deletion. Checks constrain fields and progress;
indexes support per-user history queries. Account and data APIs live in
[`backend/member3/`](../backend/member3/README.md), including Member 2
integration guidance and test instructions. Run tests from the repository root
with `python -m unittest discover -s tests -v`.
