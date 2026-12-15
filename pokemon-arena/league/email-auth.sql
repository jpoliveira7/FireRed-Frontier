-- Apply with the database administrator before enabling email auth.
-- Keep existing users, passwords, sessions, saves and rankings unchanged.
BEGIN;
CREATE TABLE IF NOT EXISTS arena_league.account_emails (
 uid INTEGER PRIMARY KEY REFERENCES arena_league.users(id) ON DELETE CASCADE,
 email TEXT NOT NULL UNIQUE CHECK(length(email) BETWEEN 3 AND 254 AND email=lower(email)),
 verified_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS arena_league.email_challenges (
 digest TEXT PRIMARY KEY CHECK(length(digest)=64),
 email TEXT NOT NULL CHECK(length(email) BETWEEN 3 AND 254 AND email=lower(email)),
 purpose TEXT NOT NULL CHECK(purpose IN ('register','link','reset')),
 uid INTEGER REFERENCES arena_league.users(id) ON DELETE CASCADE,
 expires BIGINT NOT NULL,
 CHECK((purpose='register' AND uid IS NULL) OR (purpose<>'register' AND uid IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS email_challenges_expiry ON arena_league.email_challenges(expires);
ALTER TABLE arena_league.account_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_league.email_challenges ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arena_league.account_emails, arena_league.email_challenges FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON arena_league.account_emails, arena_league.email_challenges TO arena_league_app;
DROP POLICY IF EXISTS server_access ON arena_league.account_emails;
DROP POLICY IF EXISTS server_access ON arena_league.email_challenges;
CREATE POLICY server_access ON arena_league.account_emails FOR ALL TO arena_league_app USING (true) WITH CHECK (true);
CREATE POLICY server_access ON arena_league.email_challenges FOR ALL TO arena_league_app USING (true) WITH CHECK (true);
COMMIT;
