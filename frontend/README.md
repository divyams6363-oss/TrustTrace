# TrustTrace Frontend

## Development

Run the Flask backend from the repository root with `python backend\app.py`,
then run `npm ci` and `npm run dev` from this folder. Vite proxies `/api` to
`http://127.0.0.1:5000`. Set `VITE_API_BASE_URL` only when the API is hosted on
a different origin; leave it unset for the same-origin Docker deployment. The
API client accepts either the backend origin or an origin ending in `/api`.

Use `npm run build` for a production build and `npm run lint` for ESLint.

## Persistence and deployment

The backend stores accounts, scan history, reports, and learning progress in
SQLite. A local database defaults to `instance\trusttrace.db`. For deployment,
use the root Docker Compose setup, which mounts a persistent volume at
`/data` and serves the frontend and backend on the same origin. Do not deploy
SQLite to an ephemeral filesystem or delete the named volume if its data must
be retained.
