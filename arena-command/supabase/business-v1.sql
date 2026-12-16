create table public.arena_command_business_v1 (
 id uuid primary key,
 kind text not null check(kind in ('expense','campaign')),
 title text not null check(char_length(title) between 1 and 120),
 category text not null check(category in ('hosting','software','marketing','other','sponsor')),
 amount_cents integer not null check(amount_cents between 0 and 100000000),
 currency text not null default 'EUR' check(currency='EUR'),
 start_date date not null,
 end_date date,
 created_at timestamptz not null default now(),
 created_by uuid not null references auth.users(id),
 archived_at timestamptz,
 archived_by uuid references auth.users(id),
 check((kind='expense' and amount_cents>0 and end_date is null and category<>'sponsor') or (kind='campaign' and end_date>=start_date and category='sponsor'))
);
alter table public.arena_command_business_v1 enable row level security;
revoke all on public.arena_command_business_v1 from public,anon,authenticated;
grant select,insert,update on public.arena_command_business_v1 to service_role;
create index arena_command_business_date_v1 on public.arena_command_business_v1(kind,start_date);
create function public.arena_command_business_summary_v1(p_days integer) returns jsonb language sql stable security invoker set search_path='' as $$
with b as (select (now() at time zone 'UTC')::date as today, greatest(1,least(coalesce(p_days,30),90)) as days),
 expenses as (select e.* from public.arena_command_business_v1 e,b where e.kind='expense' and e.archived_at is null and e.start_date between b.today-b.days+1 and b.today),
 drafts as (select e.* from public.arena_command_business_v1 e where e.kind='campaign' and e.archived_at is null)
select jsonb_build_object('expenseTotal',coalesce((select sum(amount_cents) from expenses),0),'expenseCount',(select count(*) from expenses),'campaignCount',(select count(*) from drafts),'expenses',coalesce((select jsonb_agg(to_jsonb(x) order by start_date desc,created_at desc) from (select id,title,category,amount_cents,start_date,created_at from expenses order by start_date desc,created_at desc limit 100)x),'[]'::jsonb),'drafts',coalesce((select jsonb_agg(to_jsonb(x) order by start_date desc,created_at desc) from (select id,title,amount_cents,start_date,end_date,created_at from drafts order by start_date desc,created_at desc limit 100)x),'[]'::jsonb),'categories',coalesce((select jsonb_agg(to_jsonb(x)) from (select category,sum(amount_cents) as total from expenses group by category)x),'[]'::jsonb));
$$;
revoke all on function public.arena_command_business_summary_v1(integer) from public,anon,authenticated;
grant execute on function public.arena_command_business_summary_v1(integer) to service_role;