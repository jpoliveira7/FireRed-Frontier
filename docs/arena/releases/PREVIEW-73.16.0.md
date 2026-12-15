# Arena 73.16 — Commercial Control Center preview

The private Node 22 operator console communicates with the backend over HTTPS or local loopback. It is intentionally not a browser-based administrator panel; browser requests remain blocked and no admin token is embedded in the game.

## Operations
Set ARENA_ADMIN_TOKEN in the private environment and optionally ARENA_ADMIN_URL (defaults to http://127.0.0.1:8787). With the backend running, use:

- `node server/arena-commercial/control.mjs status` — server state.
- `node server/arena-commercial/control.mjs show` — policy, revision and launch readiness.
- `node server/arena-commercial/control.mjs apply POLICY.json REVISION` — validated policy replacement.
- `node server/arena-commercial/control.mjs history` — last 200 successful policy updates and stops.
- `node server/arena-commercial/control.mjs stop` — persist emergency shutdown.

Policy updates and history are written together atomically by the single-instance file store. History records action, revision and time, not credentials or campaign contents. It is bounded operational history, not immutable compliance evidence. A corrupt file may require recovery stop, which resets history. Existing 73.15 files migrate on the next successful update.

## Remaining work
Deploy a private service with TLS, secrets, persistent storage, rate limiting, backup and authenticated operator access. A graphical private admin panel, multi-user roles and immutable audit storage are not included. Health is an authenticated point-in-time check, not ongoing monitoring. The public sponsor route always returns disabled, irrespective of configuration. No real advertiser or licensing approval is included.
