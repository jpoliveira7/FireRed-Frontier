-- Preview only. Apply after verified recovery and rights approval.
BEGIN;
CREATE TABLE IF NOT EXISTS arena_league.secure_summon_state (
 uid INTEGER PRIMARY KEY REFERENCES arena_league.users(id),
 pity INTEGER NOT NULL CHECK(pity BETWEEN 0 AND 99)
);
CREATE TABLE IF NOT EXISTS arena_league.secure_summon_receipts (
 uid INTEGER NOT NULL REFERENCES arena_league.users(id),
 request_id TEXT NOT NULL CHECK(length(request_id)=32),
 banner INTEGER NOT NULL CHECK(banner IN (150,151,384)),
 quantity INTEGER NOT NULL CHECK(quantity IN (1,10)),
 cost INTEGER NOT NULL CHECK(cost=quantity*20),
 balance_after BIGINT NOT NULL CHECK(balance_after BETWEEN 0 AND 1000000000),
 pity INTEGER NOT NULL CHECK(pity BETWEEN 0 AND 99),
 rules_version TEXT NOT NULL,
 created BIGINT NOT NULL,
 PRIMARY KEY(uid,request_id)
);
CREATE TABLE IF NOT EXISTS arena_league.secure_summon_specimens (
 uid INTEGER NOT NULL,
 request_id TEXT NOT NULL,
 slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 9),
 species INTEGER NOT NULL CHECK(species>0),
 rank TEXT NOT NULL CHECK(rank IN ('R','SR','SSR','LR','LEGEND')),
 shiny BOOLEAN NOT NULL,
 PRIMARY KEY(uid,request_id,slot),
 FOREIGN KEY(uid,request_id) REFERENCES arena_league.secure_summon_receipts(uid,request_id)
);
ALTER TABLE arena_league.secure_summon_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_league.secure_summon_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_league.secure_summon_specimens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arena_league.secure_summon_state,arena_league.secure_summon_receipts,arena_league.secure_summon_specimens FROM PUBLIC,anon,authenticated,arena_league_app;
GRANT SELECT,INSERT,UPDATE ON arena_league.secure_summon_state TO arena_league_app;
GRANT SELECT,INSERT ON arena_league.secure_summon_receipts,arena_league.secure_summon_specimens TO arena_league_app;
DROP POLICY IF EXISTS server_access ON arena_league.secure_summon_state;
CREATE POLICY server_access ON arena_league.secure_summon_state FOR ALL TO arena_league_app USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS server_read ON arena_league.secure_summon_receipts;
CREATE POLICY server_read ON arena_league.secure_summon_receipts FOR SELECT TO arena_league_app USING (true);
DROP POLICY IF EXISTS server_insert ON arena_league.secure_summon_receipts;
CREATE POLICY server_insert ON arena_league.secure_summon_receipts FOR INSERT TO arena_league_app WITH CHECK (true);
DROP POLICY IF EXISTS server_read ON arena_league.secure_summon_specimens;
CREATE POLICY server_read ON arena_league.secure_summon_specimens FOR SELECT TO arena_league_app USING (true);
DROP POLICY IF EXISTS server_insert ON arena_league.secure_summon_specimens;
CREATE POLICY server_insert ON arena_league.secure_summon_specimens FOR INSERT TO arena_league_app WITH CHECK (true);
COMMIT;
