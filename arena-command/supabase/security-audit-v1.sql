create table public.arena_command_security_events_v1 (
 id uuid primary key default gen_random_uuid(), actor uuid not null,
 action text not null check(action in ('verify','business_create','business_archive','stripe_reconcile','liveops_create','liveops_state','review_add','ad_report_add','ad_report_correct')),
 status integer not null check(status between 200 and 599), created_at timestamptz not null default now()
);
alter table public.arena_command_security_events_v1 enable row level security;
revoke all on public.arena_command_security_events_v1 from public,anon,authenticated,service_role;
grant select,insert on public.arena_command_security_events_v1 to service_role;
create index arena_command_security_events_created_idx on public.arena_command_security_events_v1(created_at desc,id);
create function public.arena_command_security_summary_v1(p_days integer) returns jsonb language sql stable security invoker set search_path='' as $$
with b as (select greatest(1,least(coalesce(p_days,30),90)) days,(now() at time zone 'UTC')::date today),
 events as (select e.* from public.arena_command_security_events_v1 e,b where created_at>=((today-days+1)::timestamp at time zone 'UTC') and created_at<=now())
select jsonb_build_object('total',(select count(*) from events),'verified',(select count(*) from events where action='verify' and status between 200 and 299),'operations',(select count(*) from events where action<>'verify'),'failed',(select count(*) from events where status>=400),'rows',coalesce((select jsonb_agg(to_jsonb(x) order by created_at desc,id) from (select id,actor,action,status,created_at from events order by created_at desc,id limit 100)x),'[]'::jsonb));
$$;
revoke all on function public.arena_command_security_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_security_summary_v1(integer) to service_role;
