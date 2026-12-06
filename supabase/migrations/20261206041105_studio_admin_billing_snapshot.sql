begin;

create or replace function studio_admin_private.live_snapshot_v3()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  snapshot jsonb := studio_admin_private.live_snapshot_v2();
  as_of timestamptz := (snapshot ->> 'asOf')::timestamptz;
  total_accounts bigint := (snapshot ->> 'accounts')::bigint;
  recorded_entitlements bigint;
  creator_accounts bigint;
  plus_accounts bigint;
begin
  -- Match the Studio API plan resolver. An absent or expired record falls back
  -- to Free. Agency entitlements resolve to Pro Plus for this API.
  select count(*),
    count(*) filter (where e.plan_tier = 'pro_creator' and (e.period_end is null or e.period_end > as_of)),
    count(*) filter (where e.plan_tier in ('pro_plus', 'agency') and (e.period_end is null or e.period_end > as_of))
    into recorded_entitlements, creator_accounts, plus_accounts
    from public.studio_user_entitlements as e
    join auth.users as u on u.id = e.user_id
    where u.deleted_at is null and u.is_anonymous is not true;

  return snapshot || jsonb_build_object('billing', jsonb_build_object(
    'recordedEntitlements', recorded_entitlements,
    'planCounts', jsonb_build_object(
      'free', total_accounts - creator_accounts - plus_accounts,
      'proCreator', creator_accounts, 'proPlus', plus_accounts
    )
  ));
end;
$$;
revoke execute on function studio_admin_private.live_snapshot_v3() from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.live_snapshot_v3() to anon;

create or replace function public.studio_admin_live_snapshot_v3()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select studio_admin_private.live_snapshot_v3(); $$;
revoke execute on function public.studio_admin_live_snapshot_v3() from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_live_snapshot_v3() to anon;

commit;
