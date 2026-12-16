create table public.arena_telemetry_v1 (
 event_id uuid primary key,
 actor_id uuid not null references auth.users(id) on delete cascade,
 session_id uuid not null,
 received_at timestamptz not null default now(),
 game_version text not null check (game_version ~ '^[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$'),
 event_name text not null check(event_name in ('session_start','session_end','battle_start','battle_end','summon_result','client_error','onboarding_step')),
 detail text not null default '' check (length(detail)<=32 and detail ~ '^[a-zA-Z0-9_-]*$'),
 outcome text not null default '' check(outcome in ('','win','loss','draw','quit','common','uncommon','rare','epic','legendary','mythic','other')),
 duration_ms integer check(duration_ms between 0 and 14400000)
);
alter table public.arena_telemetry_v1 enable row level security;
revoke all on public.arena_telemetry_v1 from public, anon, authenticated;
grant select,insert,delete on public.arena_telemetry_v1 to service_role;
create index arena_telemetry_received_v1 on public.arena_telemetry_v1(received_at);
create index arena_telemetry_actor_time_v1 on public.arena_telemetry_v1(actor_id,received_at) where event_name='session_start';
create index arena_telemetry_session_v1 on public.arena_telemetry_v1(actor_id,session_id,event_name);
create function public.arena_telemetry_summary_v1(p_days integer) returns jsonb
language sql stable security invoker set search_path = '' as $$
with bounds as (
 select (now() at time zone 'UTC')::date as today, greatest(1,least(coalesce(p_days,30),90)) as days
), events as (
 select e.*, (e.received_at at time zone 'UTC')::date as day from public.arena_telemetry_v1 e,bounds b
 where e.received_at >= ((b.today-b.days+1)::timestamp at time zone 'UTC') and e.received_at<=now()
), starts as (select distinct actor_id,day from events where event_name='session_start'),
 daily as (select d::date as day from bounds b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') d),
 first_seen as (select actor_id,min((received_at at time zone 'UTC')::date) as day from public.arena_telemetry_v1 where event_name='session_start' group by actor_id),
 cohorts as (select n, count(*) filter(where f.day+n<=b.today) as eligible,
 count(*) filter(where f.day+n<=b.today and exists(select 1 from public.arena_telemetry_v1 e where e.actor_id=f.actor_id and e.event_name='session_start' and e.received_at>=((f.day+n)::timestamp at time zone 'UTC') and e.received_at<((f.day+n+1)::timestamp at time zone 'UTC'))) as returned
 from bounds b cross join (values(1),(7),(30)) v(n) left join first_seen f on f.day>=b.today-b.days+1 and f.day<=b.today group by n),
 counts as (select count(*) as events,count(*) filter(where event_name='battle_end') as battles,count(*) filter(where event_name='battle_end' and outcome='win') as wins,count(*) filter(where event_name='battle_end' and outcome='loss') as losses,count(*) filter(where event_name='battle_end' and outcome='quit') as quits,count(*) filter(where event_name='summon_result') as summons,count(*) filter(where event_name='client_error') as errors,avg(duration_ms) filter(where event_name='session_end' and duration_ms is not null) as avg_session_ms from events),
 modes as (select detail as mode,count(*) as battles,count(*) filter(where outcome='win') as wins,count(*) filter(where outcome='quit') as quits from events where event_name='battle_end' group by detail),
 rarities as (select outcome as rarity,count(*) as total from events where event_name='summon_result' group by outcome)
select jsonb_build_object('events',c.events,'active', (select count(distinct actor_id) from starts),'dau',(select count(distinct s.actor_id) from starts s where s.day=b.today),'wau',(select count(distinct e.actor_id) from public.arena_telemetry_v1 e where e.event_name='session_start' and e.received_at>=((b.today-6)::timestamp at time zone 'UTC') and e.received_at<=now()),'mau',(select count(distinct e.actor_id) from public.arena_telemetry_v1 e where e.event_name='session_start' and e.received_at>=((b.today-29)::timestamp at time zone 'UTC') and e.received_at<=now()),'battles',c.battles,'wins',c.wins,'losses',c.losses,'quits',c.quits,'summons',c.summons,'errors',c.errors,'avgSessionMs',round(c.avg_session_ms),'daily',coalesce((select jsonb_agg(jsonb_build_object('date',d.day,'active',(select count(*) from starts s where s.day=d.day)) order by d.day) from daily d),'[]'::jsonb),'retention',coalesce((select jsonb_agg(jsonb_build_object('day',n,'eligible',eligible,'returned',returned) order by n) from cohorts),'[]'::jsonb),'modes',coalesce((select jsonb_agg(to_jsonb(m) order by battles desc) from modes m),'[]'::jsonb),'rarities',coalesce((select jsonb_agg(to_jsonb(r) order by total desc) from rarities r),'[]'::jsonb),'collection','not_enabled') from bounds b cross join counts c;
$$;
revoke all on function public.arena_telemetry_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_telemetry_summary_v1(integer) to service_role;