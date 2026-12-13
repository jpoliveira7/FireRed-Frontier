CREATE TABLE arena_league.legacy57 (
 uid integer PRIMARY KEY REFERENCES arena_league.users(id),
 source_name text NOT NULL UNIQUE,
 imported bigint NOT NULL,
 snapshot text NOT NULL CHECK(octet_length(snapshot)<=131072)
);
ALTER TABLE arena_league.legacy57 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arena_league.legacy57 FROM public, anon, authenticated, service_role;
GRANT SELECT, INSERT ON arena_league.legacy57 TO arena_league_app;
CREATE POLICY legacy_read ON arena_league.legacy57 FOR SELECT TO arena_league_app USING(true);
CREATE POLICY legacy_insert ON arena_league.legacy57 FOR INSERT TO arena_league_app WITH CHECK(true);
