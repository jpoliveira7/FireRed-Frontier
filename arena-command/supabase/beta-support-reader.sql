-- Applied migration arena_command_beta_support_reader; no public access.
GRANT USAGE ON SCHEMA arena_league TO service_role;
GRANT SELECT ON arena_league.beta_support_reports TO service_role;
CREATE OR REPLACE FUNCTION public.arena_command_beta_support_v1(p_days integer) RETURNS jsonb
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
WITH bounds AS (SELECT ((now() AT TIME ZONE 'UTC')::date - (greatest(1,least(coalesce(p_days,30),90))-1))::timestamp AT TIME ZONE 'UTC' AS start_at),
filtered AS (SELECT id,created_at,category,message FROM arena_league.beta_support_reports,bounds WHERE created_at>=start_at AND created_at<=now()),
recent AS (SELECT * FROM filtered ORDER BY created_at DESC,id DESC LIMIT 100)
SELECT jsonb_build_object('total',(SELECT count(*) FROM filtered),'rows',coalesce((SELECT jsonb_agg(to_jsonb(recent) ORDER BY created_at DESC,id DESC) FROM recent),'[]'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.arena_command_beta_support_v1(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.arena_command_beta_support_v1(integer) TO service_role;
