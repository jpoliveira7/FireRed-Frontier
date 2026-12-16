create or replace function public.arena_command_finance_summary_v2(p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
with b as (
 select (now() at time zone 'UTC')::date as today, greatest(1,least(coalesce(p_days,30),90)) as days
), bounds as (
 select ((today-days+1)::timestamp at time zone 'UTC') as start_at,now() as end_at,today,days from b
), created as (
 select o.* from public.arena_resource_orders_v1 o,bounds b where o.created_at between b.start_at and b.end_at
), delivered as (
 select o.* from public.arena_resource_orders_v1 o,bounds b where o.delivered_at between b.start_at and b.end_at and o.status='delivered' and lower(o.currency)='eur'
), previous_delivered as (
 select o.resource,o.quantity,o.price_cents,o.user_id from public.arena_resource_orders_v1 o,bounds b where o.delivered_at between b.start_at-b.days*interval '1 day' and b.end_at-b.days*interval '1 day' and o.status='delivered' and lower(o.currency)='eur'
), previous_created as (
 select o.id from public.arena_resource_orders_v1 o,bounds b where o.created_at between b.start_at-b.days*interval '1 day' and b.end_at-b.days*interval '1 day'
), products as (
 select resource,count(*) as deliveries,sum(quantity) as quantity,sum(price_cents) as revenue,count(distinct user_id) as buyers from delivered group by resource
), daily as (
 select d::date as day from bounds b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') d
)
select jsonb_build_object(
 'orders',(select count(*) from created),
 'delivered',(select count(*) from created where status='delivered'),
 'pending',(select count(*) from created where status='pending'),
 'refunded',(select count(*) from created where status='refunded'),
 'cancelled',(select count(*) from created where status='cancelled'),
 'revenue',(select coalesce(sum(price_cents),0) from delivered),
 'deliveredInPeriod',(select count(*) from delivered),
 'refundValue',(select coalesce(sum(price_cents),0) from created where status='refunded' and lower(currency)='eur'),
 'buyers',(select count(distinct user_id) from created where status='delivered'),
 'previousRevenue',(select coalesce(sum(price_cents),0) from previous_delivered),
 'previousOrders',(select count(*) from previous_created),
 'previousDeliveries',(select count(*) from previous_delivered),
 'deliveredBuyers',(select count(distinct user_id) from delivered),
 'pendingOver24h',(select count(*) from created where status='pending' and created_at<now()-interval '24 hours'),
 'products',coalesce((select jsonb_agg(to_jsonb(p) order by revenue desc,resource) from products p),'[]'::jsonb),
 'rows',coalesce((select jsonb_agg(to_jsonb(x) order by created_at desc,id desc) from (select id,resource,quantity,price_cents,currency,status,created_at,delivered_at from created order by created_at desc,id desc limit 100)x),'[]'::jsonb),
 'series',coalesce((select jsonb_agg(jsonb_build_object('date',d.day,'revenue',(select coalesce(sum(price_cents),0) from delivered x where (x.delivered_at at time zone 'UTC')::date=d.day),'orders',(select count(*) from created x where (x.created_at at time zone 'UTC')::date=d.day)) order by d.day) from daily d),'[]'::jsonb)
);
$$;
revoke all on function public.arena_command_finance_summary_v2(integer) from public,anon,authenticated;
grant execute on function public.arena_command_finance_summary_v2(integer) to service_role;
