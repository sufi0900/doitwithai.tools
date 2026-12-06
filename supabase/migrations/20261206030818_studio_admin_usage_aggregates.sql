begin;

-- Reuse the v1 credential check before reading any source tables.
create or replace function studio_admin_private.live_snapshot_v2()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  snapshot jsonb := studio_admin_private.live_snapshot_v1();
  as_of timestamptz := (snapshot ->> 'asOf')::timestamptz;
  since timestamptz := as_of - interval '720 hours';
  tool_breakdown jsonb;
  token_entries bigint;
  total_tokens numeric;
  job_counts jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('id', tool_id, 'runs', run_count)
                            order by run_count desc, tool_id), '[]'::jsonb)
    into tool_breakdown
    from (
      select tool_id, run_count
      from public.tool_usage_stats
      where run_count > 0 and tool_id ~ '^[a-z0-9][a-z0-9-]{0,99}$'
      order by run_count desc, tool_id
      limit 10
    ) as top_tools;

  select count(*), coalesce(sum(ledger.total_tokens), 0)
    into token_entries, total_tokens
    from public.token_usage_ledger as ledger
    where ledger.created_at between since and as_of;

  select jsonb_build_object(
    'drafting', count(*) filter (where status = 'drafting'),
    'approved', count(*) filter (where status = 'approved'),
    'published', count(*) filter (where status = 'published'),
    'blocked', count(*) filter (where status = 'blocked'),
    'other', count(*) filter (where status is null or status not in ('drafting', 'approved', 'published', 'blocked'))
  )
    into job_counts
    from public.agency_production_runs
    where started_at between since and as_of;

  return snapshot || jsonb_build_object('usage', jsonb_build_object(
    'toolBreakdown', tool_breakdown,
    'agency', jsonb_build_object('tokenEntries', token_entries, 'totalTokens', total_tokens, 'jobs', job_counts)
  ));
end;
$$;
revoke execute on function studio_admin_private.live_snapshot_v2() from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.live_snapshot_v2() to anon;

create or replace function public.studio_admin_live_snapshot_v2()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select studio_admin_private.live_snapshot_v2(); $$;
revoke execute on function public.studio_admin_live_snapshot_v2() from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_live_snapshot_v2() to anon;

commit;
