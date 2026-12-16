create table public.arena_command_review_events_v1 (
 id uuid primary key, uid integer not null check(uid>0), actor uuid not null,
 decision text not null check(decision in ('review','resolved')),
 category text not null check(category in ('support','conduct','integrity','other')),
 created_at timestamptz not null default now()
);
alter table public.arena_command_review_events_v1 enable row level security;
revoke all on public.arena_command_review_events_v1 from public,anon,authenticated,service_role;
grant select,insert on public.arena_command_review_events_v1 to service_role;
create index arena_command_review_events_uid_idx on public.arena_command_review_events_v1(uid,created_at desc,id);
create function public.arena_command_review_add_v1(p_id uuid,p_uid integer,p_actor uuid,p_decision text,p_category text) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from arena_league.users where id=p_uid) then return false; end if;
 insert into public.arena_command_review_events_v1(id,uid,actor,decision,category) values(p_id,p_uid,p_actor,p_decision,p_category) on conflict(id) do nothing;
 return exists(select 1 from public.arena_command_review_events_v1 where id=p_id and uid=p_uid and actor=p_actor and decision=p_decision and category=p_category);
end;
$$;
create function public.arena_command_review_summary_v1() returns jsonb
language sql stable security invoker set search_path='' as $$
select coalesce(jsonb_object_agg(s.uid::text,coalesce((select jsonb_agg(to_jsonb(e) order by e.created_at desc,e.id desc) from (select id,actor,decision,category,created_at from public.arena_command_review_events_v1 where uid=s.uid order by created_at desc,id desc limit 10)e),'[]'::jsonb)),'{}'::jsonb)
from (select uid from arena_league.adventure order by updated desc,uid limit 100)s;
$$;
revoke all on function public.arena_command_review_add_v1(uuid,integer,uuid,text,text) from public,anon,authenticated;
revoke all on function public.arena_command_review_summary_v1() from public,anon,authenticated;
grant execute on function public.arena_command_review_add_v1(uuid,integer,uuid,text,text) to service_role;
grant execute on function public.arena_command_review_summary_v1() to service_role;
