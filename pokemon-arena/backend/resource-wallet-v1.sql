-- Arena resource shop: dormant server-side wallet; no balance migration or payment activation.
create table public.arena_resource_wallet_v1 (
  user_id uuid not null references auth.users(id) on delete restrict,
  resource text not null check (resource in ('crystals','credits','balls','energy')),
  balance bigint not null default 0 check (balance between 0 and 9007199254740991),
  updated_at timestamptz not null default now(),
  primary key (user_id,resource)
);
create table public.arena_resource_orders_v1 (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  resource text not null check (resource in ('crystals','credits','balls','energy')),
  quantity integer not null check (quantity > 0),
  price_cents integer not null check (price_cents > 0),
  currency text not null default 'eur' check (currency='eur'),
  status text not null default 'pending' check (status in ('pending','cancelled','delivered','refunded')),
  provider_session_id text unique,
  provider_event_id text unique,
  created_at timestamptz not null default now(),
  delivered_at timestamptz,
  unique (id,user_id,resource),
  check (status <> 'delivered' or (provider_session_id is not null and provider_event_id is not null and delivered_at is not null))
);
create table public.arena_resource_ledger_v1 (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  resource text not null check (resource in ('crystals','credits','balls','energy')),
  delta bigint not null check (delta <> 0 and delta between -9007199254740991 and 9007199254740991),
  balance_after bigint not null check (balance_after between 0 and 9007199254740991),
  reason text not null check (reason in ('purchase','refund','adjustment','earned','spent')),
  order_id uuid,
  created_at timestamptz not null default now(),
  foreign key (order_id,user_id,resource) references public.arena_resource_orders_v1(id,user_id,resource) on delete restrict,
  check (reason not in ('purchase','refund') or order_id is not null),
  check (reason <> 'purchase' or delta > 0),
  check (reason <> 'refund' or delta < 0)
);
create unique index arena_resource_ledger_order_reason_v1 on public.arena_resource_ledger_v1(order_id,reason) where order_id is not null;
create index arena_resource_orders_user_time_v1 on public.arena_resource_orders_v1(user_id,created_at desc);
create index arena_resource_ledger_user_time_v1 on public.arena_resource_ledger_v1(user_id,created_at desc);
alter table public.arena_resource_wallet_v1 enable row level security;
alter table public.arena_resource_orders_v1 enable row level security;
alter table public.arena_resource_ledger_v1 enable row level security;
revoke all on public.arena_resource_wallet_v1,public.arena_resource_orders_v1,public.arena_resource_ledger_v1 from public,anon,authenticated,service_role;
grant select on public.arena_resource_wallet_v1,public.arena_resource_ledger_v1 to authenticated;
grant select on public.arena_resource_wallet_v1,public.arena_resource_orders_v1,public.arena_resource_ledger_v1 to service_role;
create policy arena_wallet_owner_read_v1 on public.arena_resource_wallet_v1 for select to authenticated using ((select auth.uid())=user_id);
create policy arena_ledger_owner_read_v1 on public.arena_resource_ledger_v1 for select to authenticated using ((select auth.uid())=user_id);
-- No client writes, no order access from browser, no service_role writes, no fulfillment RPC.
-- A future migration must explicitly authorize a verified server-only fulfillment transaction.
