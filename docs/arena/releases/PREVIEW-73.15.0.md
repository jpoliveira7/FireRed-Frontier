# Arena 73.15 — Commercial backend preview

Standalone Node.js 22 service, no external dependencies. Not deployed. It listens on loopback by default and is not connected to the public game.

## Operations
Set ARENA_ADMIN_TOKEN to a random secret of at least 32 characters and ARENA_POLICY_FILE to a private absolute path outside the web root. Start with `node server/arena-commercial/server.mjs`. Never commit tokens, policy files or actual advertiser data.

| Method | Route | Purpose |
|---|---|---|
| GET | /api/sponsor | Public preview response, always disabled |
| GET | /api/admin/policy | Bearer-authenticated policy and readiness |
| PUT | /api/admin/policy | Replace validated policy with matching revision |
| POST | /api/admin/stop | Persist emergency stop immediately |

All responses are non-cacheable. Updates are serialized and written atomically on one instance; stale revisions return 409. Malformed files fail closed and the stop action can reset corrupt data. Approval flags are recorded by operators, not legal verification.

## Production blockers
A real remote control plane requires private persistent storage, TLS, authenticated operator access, request rate limiting, audit logs, backups and a multi-instance transactional store if scaled. Deploy separately only after owner approval. Do not serve the source or policy directory publicly. The public route is deliberately hard-disabled even if synthetic approvals pass. No browser admin token, live advertising, payments, provider credentials or real advertiser information are included. The local emergency stop is implemented and persistent, but no production emergency control is active. The game remains unchanged.
