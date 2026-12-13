BEGIN;
CREATE TABLE IF NOT EXISTS arena_league.adventure (
 uid integer PRIMARY KEY REFERENCES arena_league.users(id),
 revision integer NOT NULL CHECK(revision>0), snapshot text NOT NULL,
 previous text, updated bigint NOT NULL);
ALTER TABLE arena_league.adventure ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arena_league.adventure FROM public, anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE ON arena_league.adventure TO arena_league_app;
DROP POLICY IF EXISTS adventure_service ON arena_league.adventure;
CREATE POLICY adventure_service ON arena_league.adventure TO arena_league_app USING(true) WITH CHECK(true);
COMMIT;
