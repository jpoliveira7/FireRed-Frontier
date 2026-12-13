# Render launch checklist — staging only
- Use a separate **Web Service**, not the current static game site. Branch `arena-battle-league-pvp-beta`, repository root unchanged. Build: `cd pokemon-arena/league && npm install --ignore-scripts`. Start: `cd pokemon-arena/league && npm start`. Health: `/health`.
- Node 22.13+; set NODE_ENV=production, DB_PATH=/var/data/league.sqlite, PUBLIC_ORIGIN to the exact HTTPS service URL. Attach persistent disk at /var/data before launch; one instance only. TRUST_RENDER_PROXY=1 only after validating forwarding headers with the actual Render proxy; otherwise the IP limit uses socket peer. No service or disk purchased by this change.
- Test two independent real devices, Safari WebGL models, touch controls, account recovery and session revocation, reconnect, service restart and SQLite integrity, concurrency, abuse and load. Back up using SQLite online backup, not a raw live copy of the database alone. Verify restore before public use.
- Gate release on CI and actual device results. Existing production game and economy are untouched. Pokémon asset and trademark rights must be reviewed before public distribution. No chargeable setup without approval.

## Game menu integration
After a separate persistent Web Service is deployed and verified, set pokemon-arena/league-launch.json enabled=true and url to its exact HTTPS URL, then publish the static shell. The default configuration does not expose a broken shortcut. To enable the return button, set mainGameUrl in league/index.html to the verified original game URL. Both accounts and currency remain separate: a shared wallet requires authoritative inventory/account migration rather than client-supplied values. No existing release manifest or game.html was changed.

## Disposable free demo
Use a separate free Web Service with NODE_ENV=production, LEAGUE_DEMO=1, Node 22.13+ and DB_PATH=/tmp/league-demo.sqlite. The database is explicitly disposable. Keep production league-launch.json disabled. Free hosting has shared quotas and may incur overage depending on the workspace billing settings; do not activate paid resources without approval. Use disposable accounts only. Health returns the version and demo flag.

## Release gate
CI must pass both Node integration tests and Chromium smoke tests. The smoke test intentionally blocks third-party assets and exercises the fallback, so actual Safari/WebGL model checks remain separate. Keep the existing game shortcut disabled until persistent production storage and real-device validation are complete.

## PostgreSQL cutover gate
Use the exact Session pooler URL from Supabase Connect, dedicated role arena_league_app with login enabled only at cutover, and DATABASE_URL as a Render secret. Never commit credentials. New entry point: npm run start:postgres. Keep one instance; stop old PostgreSQL process before deploying a replacement if needed to release the advisory lock. Validate new registration, restart persistence, session recovery, economy, 3D and iPhone before enabling PvP in the original game. Existing beta SQLite data can only be migrated from a verified export; no export has been obtained.
