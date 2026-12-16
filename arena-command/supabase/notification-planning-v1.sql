alter table public.arena_command_liveops_v1 drop constraint arena_command_liveops_v1_kind_check;
alter table public.arena_command_liveops_v1 add constraint arena_command_liveops_v1_kind_check check(kind in ('event','reward','promo','config','notification'));
alter table public.arena_command_liveops_v1 add constraint arena_command_liveops_v1_notification_payload_check check(kind <> 'notification' or (
 (payload->>'segment') is not null and (payload->>'segment') in ('all','observed7','observed30','not_observed30')
 and (payload->>'channel') is not null and (payload->>'channel') in ('in_game','push','email')
 and jsonb_typeof(payload->'message')='string' and (payload->>'message') is not null and char_length(btrim(payload->>'message')) between 1 and 300
 and payload->>'delivery' is not null and payload->>'delivery'='not_connected'
));
