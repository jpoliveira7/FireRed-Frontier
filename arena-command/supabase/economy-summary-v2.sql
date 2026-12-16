create or replace function public.arena_command_economy_summary_v1(p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
with b as (select (now() at time zone 'UTC')::date as today, greatest(1,least(coalesce(p_days,30),90)) as days),
 resources as (select unnest(array['crystals','credits','balls','energy']) as resource),
 movements as (select l.resource,l.delta,l.reason,l.created_at,(l.created_at at time zone 'UTC')::date as day from public.arena_resource_ledger_v1 l,b where l.created_at>=((b.today-2*b.days+1)::timestamp at time zone 'UTC') and l.created_at<=now()),
 wallets as (select resource,sum(balance) as balance,count(distinct user_id) as holders,count(*) filter(where balance=0) as zero_wallets,count(*) filter(where balance<0) as negative_wallets,round(avg(balance),2) as avg_balance,max(balance) as max_balance from public.arena_resource_wallet_v1 group by resource),
 flows as (select r.resource,coalesce(w.balance,0) as balance,coalesce(w.holders,0) as holders,coalesce(w.zero_wallets,0) as zero_wallets,coalesce(w.negative_wallets,0) as negative_wallets,w.avg_balance,w.max_balance,
 coalesce(sum(m.delta) filter(where m.delta>0 and m.day>=b.today-b.days+1),0) as earned,
 -coalesce(sum(m.delta) filter(where m.delta<0 and m.day>=b.today-b.days+1),0) as spent,
 coalesce(sum(m.delta) filter(where m.day>=b.today-b.days+1),0) as net,
 coalesce(sum(m.delta) filter(where m.day<b.today-b.days+1),0) as previous_net
 from resources r cross join b left join wallets w on w.resource=r.resource left join movements m on m.resource=r.resource group by r.resource,w.balance,w.holders,w.zero_wallets,w.negative_wallets,w.avg_balance,w.max_balance,b.today,b.days),
 daily as (
 select d::date as day,r.resource,coalesce(sum(m.delta) filter(where m.delta>0),0) as earned,-coalesce(sum(m.delta) filter(where m.delta<0),0) as spent,coalesce(sum(m.delta),0) as net
 from b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') d cross join resources r left join movements m on m.day=d::date and m.resource=r.resource group by d::date,r.resource
 ),
 reasons as (select m.resource,m.reason,count(*) as movements,coalesce(sum(m.delta) filter(where m.delta>0),0) as earned,-coalesce(sum(m.delta) filter(where m.delta<0),0) as spent from movements m,b where m.day>=b.today-b.days+1 group by m.resource,m.reason order by movements desc,m.resource,m.reason limit 100)
select jsonb_build_object('resources',coalesce((select jsonb_agg(to_jsonb(f) order by resource) from flows f),'[]'::jsonb),'reasons',coalesce((select jsonb_agg(to_jsonb(r) order by movements desc,resource,reason) from reasons r),'[]'::jsonb),'movements',(select count(*) from movements m,b where m.day>=b.today-b.days+1),'wallets',(select count(*) from public.arena_resource_wallet_v1),'daily',coalesce((select jsonb_agg(to_jsonb(d) order by day,resource) from daily d),'[]'::jsonb),'periodDays',(select days from b));
$$;
revoke all on function public.arena_command_economy_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_economy_summary_v1(integer) to service_role;