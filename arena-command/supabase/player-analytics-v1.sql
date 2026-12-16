create function public.arena_command_player_analytics_v1(p_days integer) returns jsonb language sql stable security invoker set search_path='' as $$
with b as (
 select (now() at time zone 'UTC')::date today,greatest(1,least(coalesce(p_days,30),90)) days,
 (extract(epoch from now())*1000)::bigint now_ms
), bounds as (
 select b.*, (extract(epoch from ((today-179)::timestamp at time zone 'UTC'))*1000)::bigint start_ms from b
), raw_events as (
 select a.uid,a.updated as ts from arena_league.adventure a,bounds b where a.updated between b.start_ms and b.now_ms
 union all select h.uid,h.saved_at from arena_league.adventure_history h,bounds b where h.saved_at between b.start_ms and b.now_ms
 union all select r.a,r.finished from arena_league.results r,bounds b where r.finished between b.start_ms and b.now_ms
 union all select r.b,r.finished from arena_league.results r,bounds b where r.finished between b.start_ms and b.now_ms
), observed as (
 select distinct e.uid,(to_timestamp(e.ts/1000.0) at time zone 'UTC')::date as observed_day from raw_events e join arena_league.users u on u.id=e.uid
), first_seen as (
 select uid,min(observed_day) as first_day from observed group by uid
), current_players as (
 select distinct uid from observed,b where observed_day between today-days+1 and today
), previous_players as (
 select distinct uid from observed,b where observed_day between today-2*days+1 and today-days
), daily as (
 select d::date as date,count(o.uid) as observed,count(o.uid) filter(where f.first_day=d::date) as first_observed
 from b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') d left join observed o on o.observed_day=d::date left join first_seen f on f.uid=o.uid group by d::date
), cohorts as (
 select n.offset_day as "day",count(f.uid) eligible,count(f.uid) filter(where exists(select 1 from observed o where o.uid=f.uid and o.observed_day=f.first_day+n.offset_day)) returned
 from (values (1),(7),(30)) n(offset_day) cross join b left join first_seen f on f.first_day>=b.today-b.days+1 and f.first_day+n.offset_day<b.today group by n.offset_day
)
select jsonb_build_object(
 'lookbackDays',180,'periodDays',(select days from b),
 'todayObserved',(select count(distinct uid) from observed,b where observed_day=today),
 'observed7',(select count(distinct uid) from observed,b where observed_day>=today-6),
 'observed30',(select count(distinct uid) from observed,b where observed_day>=today-29),
 'current',(select count(*) from current_players),'previous',(select count(*) from previous_players),
 'retained',(select count(*) from current_players c join previous_players p using(uid)),
 'notObservedAgain',(select count(*) from previous_players p where not exists(select 1 from current_players c where c.uid=p.uid)),
 'firstObserved',(select count(*) from first_seen,b where first_day>=today-days+1),
 'reactivated',(select count(*) from current_players c join first_seen f using(uid) cross join b where f.first_day<today-days+1 and not exists(select 1 from previous_players p where p.uid=c.uid)),
 'daily',coalesce((select jsonb_agg(to_jsonb(d) order by date) from daily d),'[]'::jsonb),
 'cohorts',coalesce((select jsonb_agg(to_jsonb(c) order by "day") from cohorts c),'[]'::jsonb)
);
$$;
revoke all on function public.arena_command_player_analytics_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_player_analytics_v1(integer) to service_role;
