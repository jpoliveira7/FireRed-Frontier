-- Applied via arena_account_erasure_preserve_opponents. Keep opponents' results without the erased player identifier.
ALTER TABLE arena_league.results ALTER COLUMN a DROP NOT NULL, ALTER COLUMN b DROP NOT NULL;
ALTER TABLE arena_league.interruptions ALTER COLUMN a DROP NOT NULL, ALTER COLUMN b DROP NOT NULL;
GRANT DELETE ON arena_league.adventure, arena_league.legacy57 TO arena_league_app;
CREATE POLICY legacy_account_erase ON arena_league.legacy57 FOR DELETE TO arena_league_app USING (true);
