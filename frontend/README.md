# TrustTrace Frontend

This folder contains the React frontend developed by Member 1.

## Development

Run `npm install` once, then `npm run dev` to start the Vite development server.
Use `npm run build` for a production build and `npm run lint` for ESLint.

## Backend integration boundary

The app remains usable without a backend. No API endpoint paths are assumed.
When the backend contracts are agreed, configure these Vite environment variables:

- `VITE_API_BASE_URL`: the API base URL.
- `VITE_SCAM_DETECTION_PATH`: the detection endpoint path.
- `VITE_SCAM_REPORT_PATH`: the scam-report endpoint path.

The detection adapter sends JSON `{ "type": "...", "content": "..." }`.
The result page reads `riskClassification`, optional numeric `riskScore`,
`explanation`, `suspiciousIndicators`, and `recommendations` from the returned
JSON object. The report adapter sends multipart form data, with an optional
`evidence` file; it displays a reference ID only when the service returns
`referenceId`. Confirm these payload and response contracts with the backend
members before connecting a service.

The shared `requestApi(path, options)` helper can be used for future
authentication, profile, history, and learning-progress integration once their
endpoint paths and contracts are provided. No credentials, account state, or
user history are stored by this frontend demo.
