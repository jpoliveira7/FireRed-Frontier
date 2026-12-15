# Arena 73.17 — Commercial Dashboard Pro (private preview)

## Local operation
1. Run the existing 73.15 backend using a private ARENA_ADMIN_TOKEN and ARENA_POLICY_FILE.
2. Run `node server/arena-commercial/dashboard.mjs` with that backend token in the private environment and a separate random ARENA_DASHBOARD_PASSWORD (32–128 URL-safe characters). Optional: ARENA_ADMIN_URL, ARENA_DASHBOARD_PORT, ARENA_LEDGER_FILE (private JSON export from the 73.11 offline ledger).
3. Open http://127.0.0.1:8788 on the same host; username arena, password from the private environment.

The server-rendered panel displays status, approval blockers, campaign date ranges, revision, financial totals from the optional private file, and operation history. Policy editing uses validated JSON; the emergency stop calls the backend. The browser never receives the backend token. Requests require local host, HTTP Basic authentication, same-origin POST and CSRF validation.

## Deployment preparation
Use Node 22, separate service credentials, private persistent storage, restrictive filesystem permissions and backups. Keep both services bound to loopback; do not expose this HTTP Basic dashboard to the Internet. A remote operator may use a protected SSH tunnel to loopback after configuring authentication. Public remote access requires a separate TLS/authentication architecture, rate limiting, identity and access review, and explicit release approval.

No production service is deployed. Financial records are manually entered, not verified payments. The campaign calendar is a date table; editing uses JSON, not a fully visual editor. The public sponsor API remains hard-disabled. No real advertisers or licensing approval are present.
