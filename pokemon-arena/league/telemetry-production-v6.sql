set local lock_timeout='3s';
set local statement_timeout='30s';
-- Additive production migration; creates only new telemetry objects.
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
 outcome text not null default '' check(outcome in ('','win','loss','draw','quit','common','uncommon','rare','epic','legendary','mythic','other','r','sr','ssr','lr','legend')),
 duration_ms integer check(duration_ms between 0 and 14400000)
);
create index telemetry_events_v6_time on arena_league.telemetry_events_v6(received_at);
create index telemetry_events_v6_actor on arena_league.telemetry_events_v6(uid,received_at);
alter table arena_league.telemetry_consent_v6 enable row level security;
alter table arena_league.telemetry_events_v6 enable row level security;
revoke all on arena_league.telemetry_consent_v6,arena_league.telemetry_events_v6 from public,anon,authenticated,service_role;
-- The existing private Cloud56 database writer must own these tables or receive narrowly scoped grants in isolated QA.
-- No public RPC and no browser-facing database access.

-- Admin read-only aggregate. The game writer and Command reader remain separate.
grant usage on schema arena_league to service_role;
grant select (uid,session_id,received_at,version,name,detail,outcome,duration_ms) on arena_league.telemetry_events_v6 to service_role;
create function public.arena_command_native_telemetry_v6(p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
with b as (
 select (now() at time zone 'UTC')::date as today, greatest(1,least(coalesce(p_days,30),90)) as days
), ev as (
 select e.uid,e.session_id,e.received_at,e.version,e.name,e.detail,e.outcome,e.duration_ms,(e.received_at at time zone 'UTC')::date as day
 from arena_league.telemetry_events_v6 e,b
 where e.received_at>=((b.today-b.days+1)::timestamp at time zone 'UTC') and e.received_at<=now()
), daily as (
 select d::date as day from b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') d
), modes as (
 select detail as mode,count(*) as battles,count(*) filter(where outcome='win') as wins,count(*) filter(where outcome='quit') as quits
 from ev where name='battle_end' group by detail
), rarities as (
 select outcome as rarity,count(*) as total from ev where name='summon_result' group by outcome
), steps as (
 select detail as step,count(distinct uid) as players,count(*) as events from ev where name='onboarding_step' group by detail
)
select jsonb_build_object(
 'source','Cloud56 native telemetry v6','events',(select count(*) from ev),
 'active',(select count(distinct uid) from ev where name='session_start'),
 'dau',(select count(distinct uid) from ev,b where name='session_start' and day=b.today),
 'wau',(select count(distinct uid) from arena_league.telemetry_events_v6 e,b where name='session_start' and received_at>=((b.today-6)::timestamp at time zone 'UTC') and received_at<=now()),
 'mau',(select count(distinct uid) from arena_league.telemetry_events_v6 e,b where name='session_start' and received_at>=((b.today-29)::timestamp at time zone 'UTC') and received_at<=now()),
 'battles',(select count(*) from ev where name='battle_end'),
 'wins',(select count(*) from ev where name='battle_end' and outcome='win'),
 'completed',(select count(*) from ev where name='battle_end' and outcome in ('win','loss','draw')),
 'avgBattleMs',(select round(avg(duration_ms)) from ev where name='battle_end' and outcome in ('win','loss','draw')),
 'losses',(select count(*) from ev where name='battle_end' and outcome='loss'),
 'quits',(select count(*) from ev where name='battle_end' and outcome='quit'),
 'summons',(select count(*) from ev where name='summon_result'),
 'avgSessionMs',(select round(avg(duration_ms)) from ev where name='session_end'),
 'daily',coalesce((select jsonb_agg(jsonb_build_object('date',d.day,'active',(select count(distinct uid) from ev where name='session_start' and day=d.day),'battles',(select count(*) from ev where name='battle_end' and day=d.day),'summons',(select count(*) from ev where name='summon_result' and day=d.day)) order by d.day) from daily d),'[]'::jsonb),
 'modes',coalesce((select jsonb_agg(to_jsonb(m) order by battles desc,mode) from modes m),'[]'::jsonb),
 'rarities',coalesce((select jsonb_agg(to_jsonb(r) order by total desc,rarity) from rarities r),'[]'::jsonb),
 'progression',coalesce((select jsonb_agg(to_jsonb(s) order by players desc,step) from steps s),'[]'::jsonb)
);
$$;
revoke all on function public.arena_command_native_telemetry_v6(integer) from public,anon,authenticated;
grant execute on function public.arena_command_native_telemetry_v6(integer) to service_role;
-- Cleanup function is invoker-only and not exposed to application users. Schedule it using a dedicated privileged maintenance role before enabling.
create function arena_league.telemetry_cleanup_v6() returns bigint
language sql volatile security invoker set search_path='' as $cleanup$
 with removed as (delete from arena_league.telemetry_events_v6 where received_at < now()-interval '90 days' returning event_id)
 select count(*) from removed;
$cleanup$;
revoke all on function arena_league.telemetry_cleanup_v6() from public,anon,authenticated,service_role;
-- A scheduler and verified retention run remain required before production rollout.
