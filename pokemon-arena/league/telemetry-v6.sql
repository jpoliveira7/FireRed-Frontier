-- Preview migration: do not apply to the production Cloud56 database.
create table arena_league.telemetry_consent_v6 (
 uid integer primary key references arena_league.users(id) on delete cascade,
 enabled boolean not null default false,
 changed_at timestamptz not null default now()
);
create table arena_league.telemetry_events_v6 (
 event_id uuid primary key,
 uid integer not null references arena_league.users(id) on delete cascade,
 session_id uuid not null,
 received_at timestamptz not null default now(),
 version text not null check(version ~ '^[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$'),
 name text not null check(name in ('session_start','session_end','battle_end','summon_result','onboarding_step')),
 detail text not null default '' check(detail ~ '^[A-Za-z0-9_-]{0,32}$'),
 outcome text not null default '' check(outcome in ('','win','loss','draw','quit','common','uncommon','rare','epic','legendary','mythic','other')),
 duration_ms integer check(duration_ms between 0 and 14400000)
);
create index telemetry_events_v6_time on arena_league.telemetry_events_v6(received_at);
create index telemetry_events_v6_actor on arena_league.telemetry_events_v6(uid,received_at);
alter table arena_league.telemetry_consent_v6 enable row level security;
alter table arena_league.telemetry_events_v6 enable row level security;
revoke all on arena_league.telemetry_consent_v6,arena_league.telemetry_events_v6 from public,anon,authenticated;
-- The existing private Cloud56 database writer must own these tables or receive narrowly scoped grants in isolated QA.
-- No public RPC and no browser-facing database access.
