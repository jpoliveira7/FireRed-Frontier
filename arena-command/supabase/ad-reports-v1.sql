create table public.arena_command_ad_reports_v1 (
 id uuid primary key, report_date date not null, provider text not null check(provider ~ '^[A-Za-z0-9._ -]{1,60}$'), placement text not null check(placement ~ '^[A-Za-z0-9._ -]{1,80}$'),
 impressions bigint not null check(impressions between 0 and 1000000000), clicks bigint not null check(clicks between 0 and impressions),
 requests bigint check(requests between 0 and 1000000000), filled bigint check(filled between 0 and requests),
 completed bigint check(completed between 0 and impressions), revenue_cents bigint not null check(revenue_cents between 0 and 100000000000),
 currency text not null default 'EUR' check(currency='EUR'), created_at timestamptz not null default now(), actor uuid not null,
 check((requests is null and filled is null) or (requests is not null and filled is not null)),
 unique(report_date,provider,placement)
);
alter table public.arena_command_ad_reports_v1 enable row level security;
revoke all on public.arena_command_ad_reports_v1 from public,anon,authenticated,service_role;
grant select,insert on public.arena_command_ad_reports_v1 to service_role;
create function public.arena_command_ad_report_add_v1(p_id uuid,p_date date,p_provider text,p_placement text,p_impressions bigint,p_clicks bigint,p_requests bigint,p_filled bigint,p_completed bigint,p_revenue bigint,p_actor uuid) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 if p_date is null or p_date>(now() at time zone 'UTC')::date then return false;end if;
 insert into public.arena_command_ad_reports_v1(id,report_date,provider,placement,impressions,clicks,requests,filled,completed,revenue_cents,actor) values(p_id,p_date,p_provider,p_placement,p_impressions,p_clicks,p_requests,p_filled,p_completed,p_revenue,p_actor) on conflict do nothing;
 return exists(select 1 from public.arena_command_ad_reports_v1 where id=p_id and report_date=p_date and provider=p_provider and placement=p_placement and impressions=p_impressions and clicks=p_clicks and requests is not distinct from p_requests and filled is not distinct from p_filled and completed is not distinct from p_completed and revenue_cents=p_revenue and actor=p_actor);
end;
$$;
create function public.arena_command_ad_summary_v1(p_days integer) returns jsonb language sql stable security invoker set search_path='' as $$
with b as (select (now() at time zone 'UTC')::date today,greatest(1,least(coalesce(p_days,30),90)) days),
 r as (select x.* from public.arena_command_ad_reports_v1 x,b where report_date between today-days+1 and today),
 grouped as (select provider,placement,count(*) as reports,sum(impressions) as impressions,sum(clicks) as clicks,sum(revenue_cents) as revenue_cents from r group by provider,placement)
select jsonb_build_object('reports',(select count(*) from r),'impressions',(select sum(impressions) from r),'clicks',(select sum(clicks) from r),'revenue_cents',(select sum(revenue_cents) from r),'requests',(select case when count(requests)=count(*) then sum(requests) end from r),'filled',(select case when count(filled)=count(*) then sum(filled) end from r),'completed',(select case when count(completed)=count(*) then sum(completed) end from r),'groups',coalesce((select jsonb_agg(to_jsonb(g) order by revenue_cents desc,provider,placement) from grouped g),'[]'::jsonb),'rows',coalesce((select jsonb_agg(to_jsonb(x) order by report_date desc,provider,placement) from (select report_date,provider,placement,impressions,clicks,requests,filled,completed,revenue_cents from r order by report_date desc,provider,placement limit 100)x),'[]'::jsonb));
$$;
revoke all on function public.arena_command_ad_report_add_v1(uuid,date,text,text,bigint,bigint,bigint,bigint,bigint,bigint,uuid) from public,anon,authenticated;
revoke all on function public.arena_command_ad_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_ad_report_add_v1(uuid,date,text,text,bigint,bigint,bigint,bigint,bigint,bigint,uuid) to service_role;
grant execute on function public.arena_command_ad_summary_v1(integer) to service_role;
