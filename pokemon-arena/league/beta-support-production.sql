-- Applied to production via arena_beta_private_support_reports. No player identifier is collected.
CREATE TABLE arena_league.beta_support_reports (
 id text PRIMARY KEY CHECK (id ~ '^[a-f0-9]{24}$'),
 created_at timestamptz NOT NULL DEFAULT now(),
 category text NOT NULL CHECK (category IN ('bug','performance','gameplay','privacy','other')),
 message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 800)
);
ALTER TABLE arena_league.beta_support_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arena_league.beta_support_reports FROM PUBLIC, anon, authenticated, service_role, arena_league_app;
GRANT INSERT ON arena_league.beta_support_reports TO arena_league_app;
CREATE POLICY beta_support_insert ON arena_league.beta_support_reports FOR INSERT TO arena_league_app WITH CHECK (true);
