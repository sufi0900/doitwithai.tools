-- Single-round-trip write-only SECURITY DEFINER RPC for AI Agent evaluation logging.
-- Works with both service-role and publishable keys (including Cloudflare Preview Workers)
-- while keeping public.ai_agent_eval_logs strictly unreadable to anon/authenticated roles.
begin;

create or replace function public.log_ai_agent_eval_turn_v1(
  p_id uuid,
  p_agent_type text,
  p_route_path text,
  p_user_id uuid default null,
  p_site_id text default null,
  p_project_id text default null,
  p_user_query_scrubbed text default '',
  p_ai_reply_scrubbed text default '',
  p_context_meta jsonb default '{}'::jsonb,
  p_model text default null,
  p_provider text default null,
  p_latency_ms integer default 0,
  p_status text default 'ok',
  p_error_code text default null,
  p_watchdog_flags text[] default '{}'::text[]
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_allowed boolean := true;
  v_safe_status text := case when p_status = 'error' then 'error' else 'ok' end;
begin
  if p_id is null or p_agent_type not in ('public_ai', 'studio_ai', 'article_ai') then
    return false;
  end if;

  if p_user_id is not null then
    select coalesce(pref.ai_quality_logging_enabled, true)
    into v_allowed
    from public.user_privacy_preferences pref
    where pref.user_id = p_user_id;

    if v_allowed is false then
      return false;
    end if;
  end if;

  insert into public.ai_agent_eval_logs (
    id,
    agent_type,
    route_path,
    user_id,
    site_id,
    project_id,
    user_query_scrubbed,
    ai_reply_scrubbed,
    context_meta,
    model,
    provider,
    latency_ms,
    status,
    error_code,
    watchdog_flags,
    review_status
  ) values (
    p_id,
    p_agent_type,
    left(coalesce(nullif(btrim(p_route_path), ''), '/unknown'), 120),
    p_user_id,
    nullif(left(btrim(coalesce(p_site_id, '')), 64), ''),
    nullif(left(btrim(coalesce(p_project_id, '')), 64), ''),
    left(coalesce(p_user_query_scrubbed, ''), 1000),
    left(coalesce(p_ai_reply_scrubbed, ''), 1500),
    coalesce(p_context_meta, '{}'::jsonb),
    nullif(left(btrim(coalesce(p_model, '')), 80), ''),
    nullif(left(btrim(coalesce(p_provider, '')), 32), ''),
    greatest(0, coalesce(p_latency_ms, 0)),
    v_safe_status,
    nullif(left(btrim(coalesce(p_error_code, '')), 64), ''),
    coalesce(p_watchdog_flags[1:12], '{}'::text[]),
    'unreviewed'
  )
  on conflict (id) do nothing;

  return true;
end;
$$;

revoke execute on function public.log_ai_agent_eval_turn_v1(
  uuid, text, text, uuid, text, text, text, text, jsonb, text, text, integer, text, text, text[]
) from public;
grant execute on function public.log_ai_agent_eval_turn_v1(
  uuid, text, text, uuid, text, text, text, text, jsonb, text, text, integer, text, text, text[]
) to anon, authenticated, service_role;

create or replace function public.record_ai_agent_eval_feedback_v1(
  p_id uuid,
  p_feedback smallint,
  p_note text default null,
  p_user_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_existing_user_id uuid;
  v_flags text[];
  v_next_flags text[];
begin
  if p_id is null or p_feedback not in (-1, 1) then
    return jsonb_build_object('ok', false, 'error', 'Invalid feedback payload.');
  end if;

  select l.user_id, coalesce(l.watchdog_flags, '{}'::text[])
  into v_existing_user_id, v_flags
  from public.ai_agent_eval_logs l
  where l.id = p_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Chat turn not found.');
  end if;

  if v_existing_user_id is not null and p_user_id is not null and v_existing_user_id <> p_user_id then
    return jsonb_build_object('ok', false, 'error', 'Not authorized to rate this response.');
  end if;

  v_next_flags := array_remove(v_flags, 'user_thumbs_down');
  if p_feedback = -1 then
    v_next_flags := array_append(v_next_flags, 'user_thumbs_down');
  end if;

  update public.ai_agent_eval_logs
  set
    user_feedback = p_feedback,
    user_feedback_note = nullif(left(btrim(coalesce(p_note, '')), 400), ''),
    watchdog_flags = v_next_flags[1:12]
  where id = p_id;

  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.record_ai_agent_eval_feedback_v1(uuid, smallint, text, uuid) from public;
grant execute on function public.record_ai_agent_eval_feedback_v1(uuid, smallint, text, uuid) to anon, authenticated, service_role;

commit;
