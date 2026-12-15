-- 73.0 staging: private adventure recovery, NOT a database disaster-recovery backup.
-- Apply before enabling history. Existing adventure rows and authoritative wallets are untouched.
BEGIN;
CREATE TABLE IF NOT EXISTS arena_league.adventure_history (
 uid INTEGER NOT NULL REFERENCES arena_league.users(id),
 revision INTEGER NOT NULL CHECK(revision>0),
 snapshot TEXT NOT NULL CHECK(octet_length(snapshot)<=262144),
 saved_at BIGINT NOT NULL CHECK(saved_at>0),
 PRIMARY KEY(uid,revision)
);
ALTER TABLE arena_league.adventure_history ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arena_league.adventure_history FROM PUBLIC, anon, authenticated, arena_league_app;
GRANT SELECT, INSERT, DELETE ON arena_league.adventure_history TO arena_league_app;
DROP POLICY IF EXISTS server_read ON arena_league.adventure_history;
CREATE POLICY server_read ON arena_league.adventure_history FOR SELECT TO arena_league_app USING (true);
DROP POLICY IF EXISTS server_insert ON arena_league.adventure_history;
CREATE POLICY server_insert ON arena_league.adventure_history FOR INSERT TO arena_league_app WITH CHECK (true);
DROP POLICY IF EXISTS server_prune ON arena_league.adventure_history;
CREATE POLICY server_prune ON arena_league.adventure_history FOR DELETE TO arena_league_app USING (true);
COMMIT;
