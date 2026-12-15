-- Read-only preflight for the dormant Arena wallet. Every *_ok must be true.
with expected(name,owner_read) as (values ('arena_resource_wallet_v1',true),('arena_resource_ledger_v1',true),('arena_resource_orders_v1',false))
select e.name, coalesce(c.relrowsecurity,false) as rls_ok,
 coalesce(not has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'),false) as anonymous_denied_ok,
 coalesce(has_table_privilege('authenticated',c.oid,'SELECT')=e.owner_read,false) as authenticated_read_ok,
 coalesce(not has_table_privilege('authenticated',c.oid,'INSERT,UPDATE,DELETE,TRUNCATE'),false) as authenticated_write_denied_ok,
 coalesce(not has_table_privilege('service_role',c.oid,'INSERT,UPDATE,DELETE,TRUNCATE'),false) as service_write_denied_ok
from expected e left join pg_class c on c.relname=e.name and c.relnamespace='public'::regnamespace
order by e.name;
select tablename,policyname,roles,cmd,qual from pg_policies
where schemaname='public' and tablename in ('arena_resource_wallet_v1','arena_resource_orders_v1','arena_resource_ledger_v1')
order by tablename;
select tablename,indexname,indexdef from pg_indexes where schemaname='public'
and tablename in ('arena_resource_orders_v1','arena_resource_ledger_v1') and indexdef like 'CREATE UNIQUE INDEX%' order by tablename,indexname;
select 'wallet' as source,count(*) as rows from public.arena_resource_wallet_v1
union all select 'orders',count(*) from public.arena_resource_orders_v1
union all select 'ledger',count(*) from public.arena_resource_ledger_v1;
-- Before checkout: isolate test wallets/orders from real resources; validate signed
-- Stripe test events (livemode=false), server catalog amount/currency and order owner,
-- and atomic exactly-once fulfillment. Never grant client write privileges.
-- This audit does not prove browser authentication or end-to-end payment delivery.
