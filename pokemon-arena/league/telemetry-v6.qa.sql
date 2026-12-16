begin;
insert into arena_league.telemetry_consent_v6(uid,enabled) values(1,true);
insert into arena_league.telemetry_events_v6(event_id,uid,session_id,version,name,detail,outcome)
values ('11111111-1111-4111-8111-111111111111',1,'22222222-2222-4222-8222-222222222222','73.0.1','session_start','',''),
('33333333-3333-4333-8333-333333333333',1,'22222222-2222-4222-8222-222222222222','73.0.1','battle_end','campaign','win');
do $$ begin
 if has_function_privilege('anon','public.arena_command_native_telemetry_v6(integer)','execute') or has_function_privilege('authenticated','public.arena_command_native_telemetry_v6(integer)','execute') then raise exception 'public access'; end if;
 if has_table_privilege('authenticated','arena_league.telemetry_events_v6','insert') then raise exception 'client insert'; end if;
end $$;
set local role service_role;
do $$ declare j jsonb; begin
 j:=public.arena_command_native_telemetry_v6(7);
 if (j->>'events')::integer<>2 or (j->>'active')::integer<>1 or (j->>'wins')::integer<>1 then raise exception 'incorrect summary: %',j; end if;
end $$;
rollback;