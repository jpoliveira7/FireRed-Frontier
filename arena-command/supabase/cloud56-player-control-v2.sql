-- Review and apply separately; no new access to credentials, emails or snapshots.
begin;
grant select (uid,item,source,acquired) on arena_league.league_inventory to service_role;
grant select (uid,kind,item) on arena_league.league_equipped to service_role;
grant select (uid,season,rating,points,best,wins,losses,draws,streak,best_streak) on arena_league.scores to service_role;
create or replace function public.arena_command_cloud_players_v1(p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
with bounds as (
 select (extract(epoch from ((((now() at time zone 'UTC')::date-greatest(1,least(coalesce(p_days,30),90))+1)::timestamp) at time zone 'UTC'))*1000)::bigint as start_ms,(extract(epoch from now())*1000)::bigint as end_ms
), recent as (
 select uid from arena_league.adventure order by updated desc,uid limit 100
)
select coalesce(jsonb_object_agg(s.uid::text,jsonb_build_object(
 'coins',u.coins,'tickets',w.tickets,'emailVerified',exists(select 1 from arena_league.account_emails e where e.uid=s.uid and e.verified_at>0),
 'savedRevisions',(select count(h.revision) from arena_league.adventure_history h,bounds b where h.uid=s.uid and h.saved_at between b.start_ms and b.end_ms),
 'matches',(select count(r.finished) from arena_league.results r,bounds b where (r.a=s.uid or r.b=s.uid) and r.finished between b.start_ms and b.end_ms),
 'ranked',(select count(r.finished) from arena_league.results r,bounds b where (r.a=s.uid or r.b=s.uid) and r.ranked=1 and r.finished between b.start_ms and b.end_ms),
 'inventoryCount',(select count(*) from arena_league.league_inventory i where i.uid=s.uid),
 'inventory',coalesce((select jsonb_agg(to_jsonb(i) order by i.acquired desc,i.item) from (select item,source,acquired from arena_league.league_inventory where uid=s.uid order by acquired desc,item limit 100)i),'[]'::jsonb),
 'equipped',coalesce((select jsonb_agg(jsonb_build_object('kind',e.kind,'item',e.item) order by e.kind) from arena_league.league_equipped e where e.uid=s.uid),'[]'::jsonb),
 'seasons',coalesce((select jsonb_agg(to_jsonb(sc) order by sc.season desc) from (select season,rating,points,best,wins,losses,draws,streak,best_streak from arena_league.scores where uid=s.uid order by season desc limit 12)sc),'[]'::jsonb),
 'recentMatches',coalesce((select jsonb_agg(to_jsonb(m) order by m.finished desc,m.ranked desc) from (select r.finished,r.ranked,case when r.winner=-1 then 'draw' when (r.a=s.uid and r.winner=0) or (r.b=s.uid and r.winner=1) then 'win' when r.winner in (0,1) then 'loss' else 'unknown' end as outcome from arena_league.results r,bounds b where (r.a=s.uid or r.b=s.uid) and r.finished between b.start_ms and b.end_ms order by r.finished desc,r.ranked desc limit 10)m),'[]'::jsonb)
)), '{}'::jsonb) from recent s join arena_league.users u on u.id=s.uid left join arena_league.league_wallet w on w.uid=s.uid;
$$;
revoke all on function public.arena_command_cloud_players_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_cloud_players_v1(integer) to service_role;
commit;
