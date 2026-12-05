begin;

create schema if not exists studio_admin_private;
revoke all on schema studio_admin_private from public, anon, authenticated, service_role;

create table if not exists studio_admin_private.read_key (
  slot boolean primary key default true check (slot),
  digest bytea not null check (octet_length(digest) = 32)
);
alter table studio_admin_private.read_key enable row level security;
revoke all on table studio_admin_private.read_key from public, anon, authenticated, service_role;

-- The private function can read Auth, but releases only three aggregate counters
-- after verifying the dedicated, high-entropy admin credential.
create or replace function studio_admin_private.live_snapshot_v1()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  headers text := current_setting('request.headers', true);
  read_key text := nullif(headers, '')::jsonb ->> 'x-studio-admin-read-key';
  as_of timestamptz := statement_timestamp();
  day_start timestamptz := date_trunc('day', as_of at time zone 'Asia/Karachi') at time zone 'Asia/Karachi';
  accounts bigint;
  signups_today bigint;
  tool_runs numeric;
begin
  if auth.uid() is not null or read_key is null or read_key !~ '^[a-f0-9]{64}$' then
    raise insufficient_privilege using message = 'Studio admin metrics access denied';
  end if;

  if not exists (
    select 1
    from studio_admin_private.read_key as credential
    where credential.slot and credential.digest = sha256(convert_to(read_key, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Studio admin metrics access denied';
  end if;

  select count(*), count(*) filter (where created_at >= day_start and created_at <= as_of)
    into accounts, signups_today
    from auth.users
    where deleted_at is null and is_anonymous is not true;

  select coalesce(sum(run_count), 0) into tool_runs from public.tool_usage_stats;

  return jsonb_build_object(
    'asOf', as_of, 'accounts', accounts, 'signupsToday', signups_today, 'toolRuns', tool_runs
  );
end;
$$;
revoke execute on function studio_admin_private.live_snapshot_v1() from public, anon, authenticated, service_role;
grant usage on schema studio_admin_private to anon;
grant execute on function studio_admin_private.live_snapshot_v1() to anon;

-- PostgREST can invoke this wrapper. The protected function stays in a private schema.
create or replace function public.studio_admin_live_snapshot_v1()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select studio_admin_private.live_snapshot_v1(); $$;
revoke execute on function public.studio_admin_live_snapshot_v1() from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_live_snapshot_v1() to anon;

commit;
