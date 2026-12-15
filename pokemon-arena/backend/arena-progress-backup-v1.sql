-- Non-authoritative, personal game snapshots. No link to commercial wallet.
create table public.arena_progress_backup_v1 (
 user_id uuid primary key references auth.users(id) on delete cascade,
 progress jsonb not null check (jsonb_typeof(progress)='object' and octet_length(progress::text)<=500000),
 revision integer not null default 1 check (revision>0),
 updated_at timestamptz not null default now()
);
alter table public.arena_progress_backup_v1 enable row level security;
revoke all on public.arena_progress_backup_v1 from public, anon, authenticated;
grant select,insert,update on public.arena_progress_backup_v1 to authenticated;
create policy arena_progress_read_own on public.arena_progress_backup_v1 for select to authenticated using ((select auth.uid())=user_id);
create policy arena_progress_insert_own on public.arena_progress_backup_v1 for insert to authenticated with check ((select auth.uid())=user_id);
create policy arena_progress_update_own on public.arena_progress_backup_v1 for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create function public.arena_progress_touch_v1() returns trigger language plpgsql security invoker set search_path='' as $$begin new.updated_at=now();return new;end;$$;
revoke all on function public.arena_progress_touch_v1() from public,anon,authenticated;
create trigger arena_progress_touch before update on public.arena_progress_backup_v1 for each row execute function public.arena_progress_touch_v1();
