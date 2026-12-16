# 6.0 — Native Cloud56 telemetry integration (implementation contract)
Status: design/preview only. No collection enabled, no production game changes.

## Identity and trust
The game authenticates integer Cloud56 users through server-issued League sessions. Supabase Auth UUIDs are for separate administrative/commercial accounts. Do not equate emails, assume matching IDs, or migrate passwords. The game telemetry actor is the authenticated Cloud56 uid determined by the server, never a caller-provided identifier. The Command admin API remains separate.
## First release
1. Add private arena_league telemetry tables for event UUID, Cloud56 uid, event name, game build, optional session UUID, server receive time and allowlisted scalar details. Separate player consent state, default off. No chat, full snapshots, emails, device fingerprint or tokens.
2. Integrate with native auth(req) in a game-server preview, require approved origin and rate limiting. Batch at most 20 events, 16 KiB, deduplicate by UUID, reject unknown event types/fields, discard events if consent withdrawn. Never trust telemetry for rewards, balance or billing.
3. Session starts, ends, battle outcomes and onboarding steps use strictly validated payloads. Official PvP outcomes continue to come from server results, not client reports. Native game account deletion and consent withdrawal must cover telemetry.
4. Create service-role-only read-only aggregates for Command. Distinguish observed active users from live connections and client-reported battle events from server-confirmed results. No synthetic data and no double-counting between Cloud56 and Supabase Auth.
5. Apply retention limit of 90 days for individual events, scheduled cleanup, access review, load tests and authenticated browser tests before enabling. Do not deploy the preview server against the live database (Cloud56 exclusive database advisory lock). Use isolated QA infrastructure.
## Release gates
- Verify live game build and session contract.
- Verify consent UI and data deletion behavior.
- Validate error, replay, concurrency, unauthorized/foreign actor and stale session scenarios.
- Test game speed and save/PvP regression; collector failure must not block gameplay.
- Approve explicit production rollout separately from the admin UI.

## Preview implementation
Branch: dev/cloud56-telemetry-v6, based on the native Cloud56 server. Added private SQL schema, consent/withdrawal, authenticated event intake, strict event-specific validation, deduplication, bounded batches and a standalone optional browser collector. The server routes use the native authenticated uid and require the approved game origin. ARENA_TELEMETRY_V6 must be explicitly enabled; default is off. The aggregate RPC is restricted to service_role. The PostgreSQL migration has only been exercised on an isolated CI database, not production.
The collector is not yet attached to the live game lifecycle or settings UI. The admin API still uses its existing sources. Before activation: wire the consent UI and authenticated request adapter, implement and validate retention cleanup, integrate native aggregates into the admin API, and run browser/game regression tests. No production deployment of the Cloud56 preview has been made.
