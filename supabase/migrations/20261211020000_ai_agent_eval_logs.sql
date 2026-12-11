begin;

-- 1. User privacy preferences (tiered consent / opt-out for AI quality evaluation logging)
create table if not exists public.user_privacy_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  ai_quality_logging_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.user_privacy_preferences enable row level security;

drop policy if exists "Users can view own privacy preferences" on public.user_privacy_preferences;
create policy "Users can view own privacy preferences"
  on public.user_privacy_preferences
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own privacy preferences" on public.user_privacy_preferences;
create policy "Users can insert own privacy preferences"
  on public.user_privacy_preferences
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own privacy preferences" on public.user_privacy_preferences;
create policy "Users can update own privacy preferences"
  on public.user_privacy_preferences
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Privacy-safe AI Agent evaluation logs (30-day retention, PII-scrubbed excerpts)
create table if not exists public.ai_agent_eval_logs (
  id uuid primary key default gen_random_uuid(),
  agent_type text not null check (agent_type in ('public_ai', 'studio_ai', 'article_ai')),
  route_path text not null,
  user_id uuid references auth.users(id) on delete cascade,
  site_id text,
  project_id text,
  user_query_scrubbed text not null default '',
  ai_reply_scrubbed text not null default '',
  context_meta jsonb not null default '{}'::jsonb,
  model text,
  provider text,
  latency_ms integer not null default 0,
  status text not null default 'ok' check (status in ('ok', 'error')),
  error_code text,
  watchdog_flags text[] not null default '{}'::text[],
  user_feedback smallint check (user_feedback in (-1, 1)),
  user_feedback_note text,
  review_status text not null default 'unreviewed' check (review_status in ('unreviewed', 'good', 'mistake', 'fixed')),
  review_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_agent_eval_logs_agent_created
  on public.ai_agent_eval_logs (agent_type, created_at desc);

create index if not exists idx_ai_agent_eval_logs_user_created
  on public.ai_agent_eval_logs (user_id, created_at desc)
  where user_id is not null;

create index if not exists idx_ai_agent_eval_logs_site_created
  on public.ai_agent_eval_logs (site_id, created_at desc)
  where site_id is not null;

create index if not exists idx_ai_agent_eval_logs_review_created
  on public.ai_agent_eval_logs (review_status, created_at desc);

create index if not exists idx_ai_agent_eval_logs_created_at
  on public.ai_agent_eval_logs (created_at desc);

alter table public.ai_agent_eval_logs enable row level security;
revoke all on public.ai_agent_eval_logs from public, anon, authenticated;

-- 3. 30-day retention cleanup helper (can be triggered by pg_cron or scheduled task)
create or replace function public.cleanup_expired_ai_agent_eval_logs(p_retention_days integer default 30)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_count integer := 0;
  safe_days integer := greatest(1, least(coalesce(p_retention_days, 30), 365));
begin
  delete from public.ai_agent_eval_logs
  where created_at < now() - make_interval(days => safe_days);
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;
revoke execute on function public.cleanup_expired_ai_agent_eval_logs(integer) from public, anon, authenticated;

-- 4. Studio Admin RPC: Summary across all 3 AI Agents
create or replace function studio_admin_private.ai_eval_summary_v1(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  request_key text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-studio-admin-directory-key';
  safe_days integer := greatest(1, least(coalesce(p_days, 30), 90));
  cutoff timestamptz := now() - make_interval(days => safe_days);
  result jsonb;
begin
  if auth.uid() is not null or request_key is null or request_key !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from studio_admin_private.account_directory_key as credential
    where credential.slot and credential.digest = sha256(convert_to(request_key, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Studio Admin AI eval access denied';
  end if;

  with windowed as (
    select *
    from public.ai_agent_eval_logs
    where created_at >= cutoff
  ),
  agents as (
    select unnest(array['public_ai', 'studio_ai', 'article_ai']) as agent_type
  ),
  per_agent as (
    select
      a.agent_type,
      count(w.id)::integer as total,
      count(w.id) filter (where cardinality(w.watchdog_flags) > 0)::integer as flagged,
      count(w.id) filter (where w.user_feedback = -1)::integer as thumbs_down,
      count(w.id) filter (where w.status = 'error')::integer as errors,
      count(w.id) filter (where w.review_status = 'mistake')::integer as mistakes,
      coalesce(round(avg(w.latency_ms))::integer, 0) as avg_latency_ms
    from agents a
    left join windowed w on w.agent_type = a.agent_type
    group by a.agent_type
  )
  select jsonb_build_object(
    'days', safe_days,
    'totalTurns', (select count(*)::integer from windowed),
    'flaggedTurns', (select count(*)::integer from windowed where cardinality(watchdog_flags) > 0),
    'thumbsDownTurns', (select count(*)::integer from windowed where user_feedback = -1),
    'errorTurns', (select count(*)::integer from windowed where status = 'error'),
    'mistakeTurns', (select count(*)::integer from windowed where review_status = 'mistake'),
    'reviewedTurns', (select count(*)::integer from windowed where review_status <> 'unreviewed'),
    'byAgent', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'agentType', pa.agent_type,
        'total', pa.total,
        'flagged', pa.flagged,
        'thumbsDown', pa.thumbs_down,
        'errors', pa.errors,
        'mistakes', pa.mistakes,
        'avgLatencyMs', pa.avg_latency_ms
      ) order by array_position(array['public_ai', 'studio_ai', 'article_ai'], pa.agent_type)), '[]'::jsonb)
      from per_agent pa
    )
  ) into result;

  return result;
end;
$$;
revoke execute on function studio_admin_private.ai_eval_summary_v1(integer) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.ai_eval_summary_v1(integer) to anon;

create or replace function public.studio_admin_ai_eval_summary_v1(p_days integer default 30)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select studio_admin_private.ai_eval_summary_v1(p_days);
$$;
revoke execute on function public.studio_admin_ai_eval_summary_v1(integer) from public, authenticated, service_role;
grant execute on function public.studio_admin_ai_eval_summary_v1(integer) to anon;

-- 5. Studio Admin RPC: Paginated & Filtered AI Agent Evaluation Log List
create or replace function studio_admin_private.ai_eval_list_v1(
  p_agent_type text default null,
  p_filter text default 'all',
  p_user_id uuid default null,
  p_site_id text default null,
  p_page integer default 1
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  request_key text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-studio-admin-directory-key';
  safe_page integer := greatest(1, least(coalesce(p_page, 1), 10000));
  safe_filter text := coalesce(nullif(btrim(p_filter), ''), 'all');
  safe_agent text := nullif(btrim(p_agent_type), '');
  safe_site text := nullif(btrim(p_site_id), '');
  result jsonb;
begin
  if auth.uid() is not null or request_key is null or request_key !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from studio_admin_private.account_directory_key as credential
    where credential.slot and credential.digest = sha256(convert_to(request_key, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Studio Admin AI eval access denied';
  end if;

  if safe_agent is not null and safe_agent not in ('public_ai', 'studio_ai', 'article_ai') then
    raise invalid_parameter_value using message = 'Invalid agent type';
  end if;

  with filtered as materialized (
    select l.*
    from public.ai_agent_eval_logs l
    where l.created_at >= now() - interval '30 days'
      and (safe_agent is null or l.agent_type = safe_agent)
      and (p_user_id is null or l.user_id = p_user_id)
      and (safe_site is null or l.site_id = safe_site)
      and (
        safe_filter = 'all'
        or (safe_filter = 'flagged' and cardinality(l.watchdog_flags) > 0)
        or (safe_filter = 'thumbs_down' and l.user_feedback = -1)
        or (safe_filter = 'errors' and l.status = 'error')
        or (safe_filter = 'mistakes' and l.review_status = 'mistake')
        or (safe_filter = 'unreviewed' and l.review_status = 'unreviewed')
        or (safe_filter = 'fixed' and l.review_status = 'fixed')
      )
    order by l.created_at desc, l.id desc
    offset ((safe_page - 1) * 25)
    limit 26
  ),
  display_rows as (
    select
      f.*,
      u.email as user_email,
      left(coalesce(
        case when jsonb_typeof(u.raw_user_meta_data -> 'full_name') = 'string'
          then nullif(btrim(u.raw_user_meta_data ->> 'full_name'), '') end,
        case when jsonb_typeof(u.raw_user_meta_data -> 'name') = 'string'
          then nullif(btrim(u.raw_user_meta_data ->> 'name'), '') end
      ), 120) as user_name
    from filtered f
    left join auth.users u on u.id = f.user_id
    order by f.created_at desc, f.id desc
    limit 25
  )
  select jsonb_build_object(
    'page', safe_page,
    'hasMore', (select count(*) > 25 from filtered),
    'items', coalesce(jsonb_agg(jsonb_build_object(
      'id', d.id,
      'agentType', d.agent_type,
      'routePath', d.route_path,
      'userId', d.user_id,
      'userEmail', d.user_email,
      'userName', d.user_name,
      'siteId', d.site_id,
      'projectId', d.project_id,
      'userQuery', d.user_query_scrubbed,
      'aiReply', d.ai_reply_scrubbed,
      'contextMeta', d.context_meta,
      'model', d.model,
      'provider', d.provider,
      'latencyMs', d.latency_ms,
      'status', d.status,
      'errorCode', d.error_code,
      'watchdogFlags', to_jsonb(d.watchdog_flags),
      'userFeedback', d.user_feedback,
      'userFeedbackNote', d.user_feedback_note,
      'reviewStatus', d.review_status,
      'reviewNote', d.review_note,
      'reviewedAt', d.reviewed_at,
      'createdAt', d.created_at
    ) order by d.created_at desc, d.id desc), '[]'::jsonb)
  )
  into result
  from display_rows d;

  return result;
end;
$$;
revoke execute on function studio_admin_private.ai_eval_list_v1(text, text, uuid, text, integer) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.ai_eval_list_v1(text, text, uuid, text, integer) to anon;

create or replace function public.studio_admin_ai_eval_list_v1(
  p_agent_type text default null,
  p_filter text default 'all',
  p_user_id uuid default null,
  p_site_id text default null,
  p_page integer default 1
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select studio_admin_private.ai_eval_list_v1(p_agent_type, p_filter, p_user_id, p_site_id, p_page);
$$;
revoke execute on function public.studio_admin_ai_eval_list_v1(text, text, uuid, text, integer) from public, authenticated, service_role;
grant execute on function public.studio_admin_ai_eval_list_v1(text, text, uuid, text, integer) to anon;

-- 6. Studio Admin RPC: Owner Triage (Good / Mistake / Fixed + Review Note)
create or replace function studio_admin_private.ai_eval_triage_v1(
  p_id uuid,
  p_review_status text,
  p_review_note text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  request_key text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-studio-admin-directory-key';
  safe_status text := btrim(coalesce(p_review_status, ''));
  safe_note text := nullif(left(btrim(coalesce(p_review_note, '')), 1000), '');
  updated_at_ts timestamptz;
begin
  if auth.uid() is not null or request_key is null or request_key !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from studio_admin_private.account_directory_key as credential
    where credential.slot and credential.digest = sha256(convert_to(request_key, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Studio Admin AI eval triage denied';
  end if;

  if p_id is null or safe_status not in ('unreviewed', 'good', 'mistake', 'fixed') then
    raise invalid_parameter_value using message = 'Invalid triage parameters';
  end if;

  update public.ai_agent_eval_logs
  set
    review_status = safe_status,
    review_note = safe_note,
    reviewed_at = now()
  where id = p_id
  returning reviewed_at into updated_at_ts;

  if updated_at_ts is null then
    return null;
  end if;

  return jsonb_build_object(
    'ok', true,
    'id', p_id,
    'reviewStatus', safe_status,
    'reviewNote', safe_note,
    'reviewedAt', updated_at_ts
  );
end;
$$;
revoke execute on function studio_admin_private.ai_eval_triage_v1(uuid, text, text) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.ai_eval_triage_v1(uuid, text, text) to anon;

create or replace function public.studio_admin_ai_eval_triage_v1(
  p_id uuid,
  p_review_status text,
  p_review_note text default null
)
returns jsonb
language sql
volatile
security invoker
set search_path = ''
as $$
  select studio_admin_private.ai_eval_triage_v1(p_id, p_review_status, p_review_note);
$$;
revoke execute on function public.studio_admin_ai_eval_triage_v1(uuid, text, text) from public, authenticated, service_role;
grant execute on function public.studio_admin_ai_eval_triage_v1(uuid, text, text) to anon;

commit;
