-- 73.0 staging: authoritative commercial wallet, deliberately separate from untrusted adventure snapshots.
-- Apply only after isolated integration tests and backup review. No balances imported or granted by this migration.
BEGIN;
CREATE TABLE IF NOT EXISTS arena_league.secure_wallet (
 uid INTEGER NOT NULL REFERENCES arena_league.users(id),
 currency TEXT NOT NULL CHECK(currency IN ('crystals','credits','balls','energy')),
 balance BIGINT NOT NULL DEFAULT 0 CHECK(balance BETWEEN 0 AND 1000000000),
 PRIMARY KEY(uid,currency)
);
CREATE TABLE IF NOT EXISTS arena_league.secure_wallet_ledger (
 source TEXT NOT NULL CHECK(source IN ('purchase','reward','spend','refund','adjustment')),
 reference TEXT NOT NULL CHECK(length(reference) BETWEEN 1 AND 160),
 uid INTEGER NOT NULL REFERENCES arena_league.users(id),
 currency TEXT NOT NULL CHECK(currency IN ('crystals','credits','balls','energy')),
 delta BIGINT NOT NULL CHECK(delta BETWEEN -1000000000 AND 1000000000 AND delta<>0),
 balance_after BIGINT NOT NULL CHECK(balance_after BETWEEN 0 AND 1000000000),
 created BIGINT NOT NULL,
 PRIMARY KEY(source,reference)
);
CREATE INDEX IF NOT EXISTS secure_wallet_ledger_uid_created ON arena_league.secure_wallet_ledger(uid,created DESC);
ALTER TABLE arena_league.secure_wallet ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_league.secure_wallet_ledger ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arena_league.secure_wallet, arena_league.secure_wallet_ledger FROM PUBLIC, anon, authenticated, arena_league_app;
GRANT SELECT, INSERT, UPDATE ON arena_league.secure_wallet TO arena_league_app;
GRANT SELECT, INSERT ON arena_league.secure_wallet_ledger TO arena_league_app;
DROP POLICY IF EXISTS server_access ON arena_league.secure_wallet;
CREATE POLICY server_access ON arena_league.secure_wallet FOR ALL TO arena_league_app USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS server_read ON arena_league.secure_wallet_ledger;
DROP POLICY IF EXISTS server_insert ON arena_league.secure_wallet_ledger;
CREATE POLICY server_read ON arena_league.secure_wallet_ledger FOR SELECT TO arena_league_app USING (true);
CREATE POLICY server_insert ON arena_league.secure_wallet_ledger FOR INSERT TO arena_league_app WITH CHECK (true);
COMMIT;
