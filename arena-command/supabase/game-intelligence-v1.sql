alter table public.arena_telemetry_v1
 add column character_id text check(character_id ~ '^[A-Za-z0-9_-]{1,64}$'),
 add column banner_id text check(banner_id ~ '^[A-Za-z0-9_-]{1,64}$');
create function public.arena_command_game_summary_v1(p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
with b as (select (now() at time zone 'UTC')::date as today, greatest(1,least(coalesce(p_days,30),90)) as days),
 ev as (select e.*, (e.received_at at time zone 'UTC')::date as day from public.arena_telemetry_v1 e,b where e.received_at>=((b.today-b.days+1)::timestamp at time zone 'UTC') and e.received_at<=now()),
 battles as (select * from ev where event_name='battle_end' and outcome in ('win','loss','draw','quit')),
 characters as (select character_id as id,count(*) as uses,count(*) filter(where outcome='win') as wins,count(*) filter(where outcome in ('win','loss','draw')) as completed,count(*) filter(where outcome='quit') as quits from battles where character_id is not null group by character_id order by uses desc,id limit 100),
 banners as (select banner_id as id,count(*) as results,count(*) filter(where outcome in ('legendary','mythic')) as high_rarity from ev where event_name='summon_result' and banner_id is not null group by banner_id order by results desc,id limit 100),
 progression as (select detail as step,count(distinct actor_id) as players,count(*) as events from ev where event_name='onboarding_step' and detail<>'' group by detail order by players desc,step limit 100),
 daily as (select d::date as day from b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') d),
 versions as (select game_version as version,count(distinct actor_id) as players,count(*) filter(where event_name='client_error') as errors from ev group by game_version order by players desc,version limit 30)
select jsonb_build_object('collection','not_enabled','battleStarts',(select count(*) from ev where event_name='battle_start'),'battleEnds',(select count(*) from battles),'completed',(select count(*) from battles where outcome in ('win','loss','draw')),'wins',(select count(*) from battles where outcome='win'),'quits',(select count(*) from battles where outcome='quit'),'avgBattleMs',(select round(avg(duration_ms)) from battles where outcome in ('win','loss','draw') and duration_ms is not null),'characterCoverage',(select count(*) from battles where character_id is not null),'bannerCoverage',(select count(*) from ev where event_name='summon_result' and banner_id is not null),'characters',coalesce((select jsonb_agg(to_jsonb(c) order by uses desc,id) from characters c),'[]'::jsonb),'banners',coalesce((select jsonb_agg(to_jsonb(c) order by results desc,id) from banners c),'[]'::jsonb),'progression',coalesce((select jsonb_agg(to_jsonb(c) order by players desc,step) from progression c),'[]'::jsonb),'versions',coalesce((select jsonb_agg(to_jsonb(c) order by players desc,version) from versions c),'[]'::jsonb),'daily',coalesce((select jsonb_agg(jsonb_build_object('date',d.day,'battles',(select count(*) from battles x where x.day=d.day),'summons',(select count(*) from ev x where x.day=d.day and event_name='summon_result')) order by d.day) from daily d),'[]'::jsonb));
$$;
revoke all on function public.arena_command_game_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_game_summary_v1(integer) to service_role;
create function public.arena_command_economy_summary_v1(p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
with b as (select (now() at time zone 'UTC')::date as today, greatest(1,least(coalesce(p_days,30),90)) as days),
 resources as (select unnest(array['crystals','credits','balls','energy']) as resource),
 movements as (select l.resource,l.delta,l.reason,l.created_at,(l.created_at at time zone 'UTC')::date as day from public.arena_resource_ledger_v1 l,b where l.created_at>=((b.today-2*b.days+1)::timestamp at time zone 'UTC') and l.created_at<=now()),
 wallets as (select resource,sum(balance) as balance,count(distinct user_id) as holders from public.arena_resource_wallet_v1 group by resource),
 flows as (select r.resource,coalesce(w.balance,0) as balance,coalesce(w.holders,0) as holders,
 coalesce(sum(m.delta) filter(where m.delta>0 and m.day>=b.today-b.days+1),0) as earned,
 -coalesce(sum(m.delta) filter(where m.delta<0 and m.day>=b.today-b.days+1),0) as spent,
 coalesce(sum(m.delta) filter(where m.day>=b.today-b.days+1),0) as net,
 coalesce(sum(m.delta) filter(where m.day<b.today-b.days+1),0) as previous_net
 from resources r cross join b left join wallets w on w.resource=r.resource left join movements m on m.resource=r.resource group by r.resource,w.balance,w.holders,b.today,b.days),
 reasons as (select m.resource,m.reason,count(*) as movements,coalesce(sum(m.delta) filter(where m.delta>0),0) as earned,-coalesce(sum(m.delta) filter(where m.delta<0),0) as spent from movements m,b where m.day>=b.today-b.days+1 group by m.resource,m.reason order by movements desc,m.resource,m.reason limit 100)
select jsonb_build_object('resources',coalesce((select jsonb_agg(to_jsonb(f) order by resource) from flows f),'[]'::jsonb),'reasons',coalesce((select jsonb_agg(to_jsonb(r) order by movements desc,resource,reason) from reasons r),'[]'::jsonb),'movements',(select count(*) from movements m,b where m.day>=b.today-b.days+1),'wallets',(select count(*) from public.arena_resource_wallet_v1),'periodDays',(select days from b));
$$;
revoke all on function public.arena_command_economy_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_economy_summary_v1(integer) to service_role;