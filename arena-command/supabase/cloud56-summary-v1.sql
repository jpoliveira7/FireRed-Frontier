-- Only the explicitly required non-credential columns are readable by service_role.
grant usage on schema arena_league to service_role;
grant select (id,coins) on arena_league.users to service_role;
grant select (uid,verified_at) on arena_league.account_emails to service_role;
grant select (uid,revision,updated) on arena_league.adventure to service_role;
grant select (uid,revision,saved_at) on arena_league.adventure_history to service_role;
grant select (a,b,finished,ranked,winner,eligible) on arena_league.results to service_role;
grant select (finished) on arena_league.interruptions to service_role;
grant select (uid,tickets) on arena_league.league_wallet to service_role;
grant select (coins,tickets,created) on arena_league.economy_log to service_role;
create function public.arena_command_cloud_summary_v1(p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
with b as (
 select (now() at time zone 'UTC')::date as today, greatest(1,least(coalesce(p_days,30),90)) as days
), bounds as (
 select b.*, (extract(epoch from ((today-days+1)::timestamp at time zone 'UTC'))*1000)::bigint as start_ms,(extract(epoch from now())*1000)::bigint as now_ms from b
), saves as (
 select a.uid,a.revision,a.updated from arena_league.adventure a
), matches as (
 select r.a,r.b,r.finished,r.ranked,r.winner,r.eligible from arena_league.results r,bounds b where r.finished between b.start_ms and b.now_ms
), observed as (
 select uid from saves,bounds b where updated between b.start_ms and b.now_ms
 union select uid from arena_league.adventure_history h,bounds b where h.saved_at between b.start_ms and b.now_ms
 union select a from matches union select b from matches
), daily as (
 select d::date as day,(extract(epoch from (d::timestamp at time zone 'UTC'))*1000)::bigint as start_ms
 from bounds b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') d
)
select jsonb_build_object(
 'source','Arena Cloud56 · PostgreSQL',
 'accounts',(select count(id) from arena_league.users),
 'linkedEmails',(select count(uid) from arena_league.account_emails where verified_at>0),
 'saves',(select count(uid) from saves),
 'observedPlayers',(select count(uid) from observed),
 'recentSaves',(select count(uid) from saves,bounds b where updated between b.start_ms and b.now_ms),
 'savedRevisions',(select count(uid) from arena_league.adventure_history h,bounds b where h.saved_at between b.start_ms and b.now_ms),
 'matches',(select count(finished) from matches),
 'ranked',(select count(finished) from matches where ranked=1),
 'eligibleRanked',(select count(finished) from matches where ranked=1 and eligible=1),
 'draws',(select count(finished) from matches where winner=-1),
 'interruptions',(select count(finished) from arena_league.interruptions i,bounds b where i.finished between b.start_ms and b.now_ms),
 'leagueCoins',(select coalesce(sum(coins),0) from arena_league.users),
 'leagueTickets',(select coalesce(sum(tickets),0) from arena_league.league_wallet),
 'shopMovements',(select count(created) from arena_league.economy_log l,bounds b where l.created between b.start_ms and b.now_ms),
 'saveRows',coalesce((select jsonb_agg(to_jsonb(s) order by updated desc,uid) from (select uid,revision,updated from saves order by updated desc,uid limit 100)s),'[]'::jsonb),
 'daily',coalesce((select jsonb_agg(jsonb_build_object('date',d.day,'matches',(select count(finished) from matches m where m.finished>=d.start_ms and m.finished<d.start_ms+86400000),'latestSaves',(select count(uid) from saves s where s.updated>=d.start_ms and s.updated<d.start_ms+86400000)) order by d.day) from daily d),'[]'::jsonb)
);
$$;
revoke all on function public.arena_command_cloud_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_cloud_summary_v1(integer) to service_role;