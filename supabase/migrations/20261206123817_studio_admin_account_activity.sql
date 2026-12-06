begin;

create or replace function studio_admin_private.live_snapshot_v4()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  snapshot jsonb := studio_admin_private.live_snapshot_v3();
  as_of timestamptz := (snapshot ->> 'asOf')::timestamptz;
  local_day timestamp := date_trunc('day', as_of at time zone 'Asia/Karachi');
  day_start timestamptz := local_day at time zone 'Asia/Karachi';
  week_start timestamptz := (local_day - interval '6 days') at time zone 'Asia/Karachi';
  signed_in_ever bigint;
  signed_in_today bigint;
  signed_in_last_seven_days bigint;
begin
  -- Each retained, permanent account contributes at most once per window.
  select count(*) filter (where last_sign_in_at <= as_of),
         count(*) filter (where last_sign_in_at between day_start and as_of),
         count(*) filter (where last_sign_in_at between week_start and as_of)
    into signed_in_ever, signed_in_today, signed_in_last_seven_days
    from auth.users
   where deleted_at is null and is_anonymous is not true;

  return snapshot || jsonb_build_object('accountActivity', jsonb_build_object(
    'signedInEver', signed_in_ever,
    'signedInToday', signed_in_today,
    'signedInLastSevenDays', signed_in_last_seven_days
  ));
end;
$$;
revoke execute on function studio_admin_private.live_snapshot_v4() from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.live_snapshot_v4() to anon;

create or replace function public.studio_admin_live_snapshot_v4()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select studio_admin_private.live_snapshot_v4(); $$;
revoke execute on function public.studio_admin_live_snapshot_v4() from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_live_snapshot_v4() to anon;

commit;
