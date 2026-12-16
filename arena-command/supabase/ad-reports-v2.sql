create table public.arena_command_ad_corrections_v1 (
 id uuid primary key, report_id uuid not null references public.arena_command_ad_reports_v1(id),
 revision integer not null check(revision between 1 and 1000000), reason text not null check(reason in ('transcription','provider_revision','other')),
 impressions bigint not null check(impressions between 0 and 1000000000), clicks bigint not null check(clicks between 0 and impressions),
 requests bigint check(requests between 0 and 1000000000), filled bigint check(filled between 0 and requests),
 completed bigint check(completed between 0 and impressions), revenue_cents bigint not null check(revenue_cents between 0 and 100000000000),
 actor uuid not null, created_at timestamptz not null default now(), unique(report_id,revision),
 check((requests is null and filled is null) or (requests is not null and filled is not null))
);
alter table public.arena_command_ad_corrections_v1 enable row level security;
revoke all on public.arena_command_ad_corrections_v1 from public,anon,authenticated,service_role;
grant select,insert on public.arena_command_ad_corrections_v1 to service_role;
create function public.arena_command_ad_correct_v1(p_id uuid,p_report uuid,p_revision integer,p_reason text,p_impressions bigint,p_clicks bigint,p_requests bigint,p_filled bigint,p_completed bigint,p_revenue bigint,p_actor uuid) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 if p_revision is null or p_revision<0 or p_revision>=1000000 then return false;end if;
 if exists(select 1 from public.arena_command_ad_reports_v1 where id=p_report) and p_revision=(select coalesce(max(revision),0) from public.arena_command_ad_corrections_v1 where report_id=p_report) then
 insert into public.arena_command_ad_corrections_v1(id,report_id,revision,reason,impressions,clicks,requests,filled,completed,revenue_cents,actor) values(p_id,p_report,p_revision+1,p_reason,p_impressions,p_clicks,p_requests,p_filled,p_completed,p_revenue,p_actor) on conflict do nothing;
 end if;
 return exists(select 1 from public.arena_command_ad_corrections_v1 where id=p_id and report_id=p_report and revision=p_revision+1 and reason=p_reason and impressions=p_impressions and clicks=p_clicks and requests is not distinct from p_requests and filled is not distinct from p_filled and completed is not distinct from p_completed and revenue_cents=p_revenue and actor=p_actor);
end;
$$;
revoke all on function public.arena_command_ad_correct_v1(uuid,uuid,integer,text,bigint,bigint,bigint,bigint,bigint,bigint,uuid) from public,anon,authenticated;
grant execute on function public.arena_command_ad_correct_v1(uuid,uuid,integer,text,bigint,bigint,bigint,bigint,bigint,bigint,uuid) to service_role;
create or replace function public.arena_command_ad_summary_v1(p_days integer) returns jsonb language sql stable security invoker set search_path='' as $$
with b as (select (now() at time zone 'UTC')::date today,greatest(1,least(coalesce(p_days,30),90)) days),
 r as (select x.id,x.report_date,x.provider,x.placement,coalesce(c.revision,0) as revision,
 coalesce(c.impressions,x.impressions) impressions,coalesce(c.clicks,x.clicks) clicks,
 case when c.id is null then x.requests else c.requests end requests,case when c.id is null then x.filled else c.filled end filled,
 case when c.id is null then x.completed else c.completed end completed,coalesce(c.revenue_cents,x.revenue_cents) revenue_cents
 from public.arena_command_ad_reports_v1 x cross join b left join lateral (select * from public.arena_command_ad_corrections_v1 where report_id=x.id order by revision desc limit 1)c on true where x.report_date between today-days+1 and today),
 grouped as (select provider,placement,count(*) as reports,sum(impressions) as impressions,sum(clicks) as clicks,sum(revenue_cents) as revenue_cents from r group by provider,placement),
 providers as (select provider,count(*) as reports,sum(impressions) impressions,sum(clicks) clicks,sum(revenue_cents) revenue_cents from r group by provider),
 daily as (select d::date as date,count(r.id) reports,sum(r.impressions) impressions,sum(r.clicks) clicks,sum(r.revenue_cents) revenue from b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') d left join r on r.report_date=d::date group by d::date),
 recent as (select * from r order by report_date desc,provider,placement limit 100)
select jsonb_build_object('reports',(select count(*) from r),'impressions',(select sum(impressions) from r),'clicks',(select sum(clicks) from r),'revenue_cents',(select sum(revenue_cents) from r),'requests',(select case when count(requests)=count(*) then sum(requests) end from r),'filled',(select case when count(filled)=count(*) then sum(filled) end from r),'completed',(select case when count(completed)=count(*) then sum(completed) end from r),'groups',coalesce((select jsonb_agg(to_jsonb(g) order by revenue_cents desc,provider,placement) from grouped g),'[]'::jsonb),'providers',coalesce((select jsonb_agg(to_jsonb(p) order by revenue_cents desc,provider) from providers p),'[]'::jsonb),'daily',coalesce((select jsonb_agg(to_jsonb(d) order by date) from daily d),'[]'::jsonb),'rows',coalesce((select jsonb_agg(to_jsonb(x)||jsonb_build_object('history',coalesce((select jsonb_agg(to_jsonb(h) order by revision desc) from (select revision,reason,created_at,actor,impressions,clicks,requests,filled,completed,revenue_cents from public.arena_command_ad_corrections_v1 where report_id=x.id order by revision desc limit 5)h),'[]'::jsonb)) order by x.report_date desc,x.provider,x.placement) from recent x),'[]'::jsonb));
$$;
revoke all on function public.arena_command_ad_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_ad_summary_v1(integer) to service_role;
