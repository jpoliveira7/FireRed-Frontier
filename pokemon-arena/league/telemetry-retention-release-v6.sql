-- Run only after verified encrypted backup/restore and the additive telemetry migration.
-- Official Supabase Cron installation; no existing jobs are removed.
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
select cron.schedule('arena-telemetry-v6-retention','0 3 * * *','select arena_league.telemetry_cleanup_v6()');
-- Verify a successful maintenance run from cron.job_run_details before opening collection.
