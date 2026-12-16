#!/usr/bin/env bash
# Restore only into a new disposable Docker container, never a remote database.
set -euo pipefail
umask 077
[[ $# = 2 ]] || { echo 'Usage: restore-rehearsal.sh archive.dump.age /secure/age-identity' >&2; exit 2; }
archive="$1"; identity="$2"
[[ -f "$archive" && -r "$archive" && -s "$archive" && -f "$identity" && -r "$identity" ]] || { echo 'Missing archive or identity' >&2; exit 2; }
for cmd in docker age; do command -v "$cmd" >/dev/null || { echo "Missing dependency: $cmd" >&2; exit 2; }; done
# Never use an inherited remote Docker context or database connection.
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT
image=postgres:17
# Pull and review the image separately before running this script.
docker image inspect "$image" >/dev/null
cid=''
cleanup() { if [[ -n "$cid" ]]; then docker rm -f -v "$cid" >/dev/null || echo 'WARNING: remove isolated rehearsal container manually' >&2; fi; }
trap cleanup EXIT
cid="$(docker run -d --pull=never --network=none --label arena.restore-rehearsal=true -e POSTGRES_HOST_AUTH_METHOD=trust "$image")"
[[ "$cid" =~ ^[a-f0-9]{64}$ ]] || { cid=''; echo 'Invalid container identifier' >&2; exit 1; }
ready=0
for attempt in {1..60}; do
  if docker exec "$cid" pg_isready -q -U postgres -h 127.0.0.1; then ready=1; break; fi
  sleep 1
done
[[ "$ready" = 1 ]] || { echo 'Isolated PostgreSQL failed to start' >&2; exit 1; }
# Supabase policy role names only; no real authentication identities are copied.
docker exec "$cid" psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres -c 'CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;'
docker exec "$cid" createdb -U postgres arena_restore_rehearsal
# Fresh disposable database only: remove its empty default schema before archive recreates it.
docker exec "$cid" psql -X -v ON_ERROR_STOP=1 -U postgres -d arena_restore_rehearsal -c 'DROP SCHEMA public RESTRICT;'
# Pipe directly: no decrypted archive written to disk and no player records printed.
# Full Supabase-specific dependencies may require an isolated Supabase stack instead.
age --decrypt -i "$identity" "$archive" | docker exec -i "$cid" pg_restore --exit-on-error --single-transaction --no-owner --no-privileges -U postgres -d arena_restore_rehearsal
# Aggregate-only checks; fail if essential tables are missing or snapshots malformed.
docker exec "$cid" psql -X -v ON_ERROR_STOP=1 -U postgres -d arena_restore_rehearsal -c "SELECT count(*) AS restored_saves, count(*) FILTER (WHERE jsonb_typeof(snapshot::jsonb)='object') AS valid_saves FROM arena_league.adventure;" -c "DO \$\$ BEGIN IF EXISTS (SELECT 1 FROM arena_league.adventure WHERE jsonb_typeof(snapshot::jsonb) IS DISTINCT FROM 'object') THEN RAISE EXCEPTION 'Invalid restored snapshot'; END IF; END \$\$;" -c 'SELECT count(*) AS restored_wallets FROM arena_league.secure_wallet;' -c 'SELECT count(*) AS restored_ledger_entries FROM arena_league.secure_wallet_ledger;'
echo 'PASS: isolated application restore and basic integrity checks; full recovery not certified.'
