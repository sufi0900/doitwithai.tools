-- Soft-delete Trash (7 days user-recoverable) + 3-day backend DB retention after permanent delete
alter table public.writer_cloud_projects
  add column if not exists trashed_at timestamptz,
  add column if not exists purged_at timestamptz;

create index if not exists writer_cloud_projects_trash_idx
  on public.writer_cloud_projects (user_id, trashed_at, purged_at);

create or replace function public.sync_writer_cloud_trash_columns()
returns trigger
language plpgsql
as $$
declare
  deleted_str text;
  purged_str text;
begin
  deleted_str := new.payload -> 'trashMeta' ->> 'deletedAtIso';
  purged_str := new.payload -> 'trashMeta' ->> 'permanentlyDeletedAtIso';

  new.trashed_at := case
    when deleted_str is not null and deleted_str <> '' then deleted_str::timestamptz
    else null
  end;

  new.purged_at := case
    when purged_str is not null and purged_str <> '' then purged_str::timestamptz
    else null
  end;

  return new;
end;
$$;

drop trigger if exists trg_sync_writer_cloud_trash_columns on public.writer_cloud_projects;
create trigger trg_sync_writer_cloud_trash_columns
  before insert or update on public.writer_cloud_projects
  for each row execute function public.sync_writer_cloud_trash_columns();

-- Backfill any existing rows that already carry trashMeta in payload
update public.writer_cloud_projects
set
  trashed_at = nullif(payload -> 'trashMeta' ->> 'deletedAtIso', '')::timestamptz,
  purged_at = nullif(payload -> 'trashMeta' ->> 'permanentlyDeletedAtIso', '')::timestamptz
where payload ? 'trashMeta';

-- Scheduled cleanup helper: hard-deletes rows 3 days after permanent delete,
-- or 10 days after soft-delete (7-day Trash window + 3-day DB grace period).
create or replace function public.purge_expired_writer_cloud_projects()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  removed_count integer;
begin
  delete from public.writer_cloud_projects
  where (purged_at is not null and purged_at < now() - interval '3 days')
     or (trashed_at is not null and trashed_at < now() - interval '10 days');

  get diagnostics removed_count = row_count;
  return removed_count;
end;
$$;

revoke all on function public.purge_expired_writer_cloud_projects() from public, anon, authenticated;
