BEGIN;
CREATE TABLE arena_league.adventure (
 uid integer PRIMARY KEY REFERENCES arena_league.users(id),
 revision integer NOT NULL CHECK(revision>0), snapshot text NOT NULL CHECK(octet_length(snapshot)<=262144),
 previous text CHECK(octet_length(previous)<=262144), updated bigint NOT NULL CHECK(updated>0));
ALTER TABLE arena_league.adventure ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arena_league.adventure FROM public, anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE ON arena_league.adventure TO arena_league_app;
CREATE POLICY adventure_service ON arena_league.adventure TO arena_league_app USING(true) WITH CHECK(true);
COMMIT;
