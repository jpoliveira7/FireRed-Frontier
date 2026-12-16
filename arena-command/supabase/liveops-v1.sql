create table public.arena_command_liveops_v1 (
 id uuid primary key,
 kind text not null check(kind in ('event','reward','promo','config')),
 title text not null check(char_length(title) between 1 and 120),
 starts_on date not null,
 ends_on date not null check(ends_on>=starts_on),
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=2000),
 state text not null default 'draft' check(state in ('draft','reviewed','archived')),
 revision integer not null default 1 check(revision>=1),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 history jsonb not null default '[]'::jsonb check(jsonb_typeof(history)='array' and jsonb_array_length(history)<=100)
);
alter table public.arena_command_liveops_v1 enable row level security;
revoke all on public.arena_command_liveops_v1 from public,anon,authenticated;
grant select,insert,update on public.arena_command_liveops_v1 to service_role;
create index arena_command_liveops_calendar_v1 on public.arena_command_liveops_v1(starts_on,ends_on);
create unique index arena_command_liveops_code_v1 on public.arena_command_liveops_v1((payload->>'code')) where kind='promo' and state<>'archived';
create function public.arena_command_liveops_summary_v1() returns jsonb language sql stable security invoker set search_path='' as $$
select jsonb_build_object('delivery','not_connected','counts',jsonb_build_object('draft',(select count(*) from public.arena_command_liveops_v1 where state='draft'),'reviewed',(select count(*) from public.arena_command_liveops_v1 where state='reviewed'),'archived',(select count(*) from public.arena_command_liveops_v1 where state='archived'),'upcoming',(select count(*) from public.arena_command_liveops_v1 where state<>'archived' and starts_on>=(now() at time zone 'UTC')::date)), 'items',coalesce((select jsonb_agg(to_jsonb(x) order by updated_at desc,id) from (select id,kind,title,starts_on,ends_on,payload,state,revision,updated_at,history from public.arena_command_liveops_v1 order by updated_at desc,id limit 100)x),'[]'::jsonb));
$$;
revoke all on function public.arena_command_liveops_summary_v1() from public,anon,authenticated;
grant execute on function public.arena_command_liveops_summary_v1() to service_role;