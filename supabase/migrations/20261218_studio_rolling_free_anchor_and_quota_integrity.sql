-- Rolling 30-Day Free Plan Anchor & Unified Anti-Abuse Domain Period Key
-- 1. Adds free_cycle_anchor_at on studio_user_entitlements (backfilled from created_at).
-- 2. Updates studio_resolve_period_window so Free users reset every 30 days from their
--    signup/first-connect anchor, while paid Creem/Paddle users reset on subscription period_end.
-- 3. Keeps studio_domain_free_usage keyed by UTC calendar month (YYYY-MM) so multi-account
--    Free-tier anti-domain-recycling works consistently regardless of each user's anchor date.
-- 4. Hardens execute permissions on consume_studio_action_quota to service_role only.

begin;

alter table public.studio_user_entitlements
  add column if not exists free_cycle_anchor_at timestamptz not null default now();

update public.studio_user_entitlements
set free_cycle_anchor_at = coalesce(created_at, now())
where free_cycle_anchor_at is distinct from coalesce(created_at, now())
  and created_at < free_cycle_anchor_at;

drop function if exists public.studio_resolve_period_window(text, timestamptz, timestamptz);

create or replace function public.studio_resolve_period_window(
  p_source text,
  p_period_start timestamptz,
  p_period_end timestamptz,
  p_free_anchor timestamptz default null
)
returns table(period_key text, window_start timestamptz, window_end timestamptz)
language plpgsql
stable
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_start timestamptz;
  v_end timestamptz;
  v_cycles integer;
begin
  if p_source in ('paddle', 'creem') and p_period_start is not null and p_period_end is not null and p_period_end > v_now then
    v_start := p_period_start;
    v_end := p_period_end;
    return query select to_char(v_start at time zone 'UTC', 'YYYY-MM-DD'), v_start, v_end;
    return;
  end if;

  if p_free_anchor is not null then
    v_cycles := greatest(0, floor(extract(epoch from (v_now - p_free_anchor)) / 2592000)::integer);
    v_start := p_free_anchor + (v_cycles * interval '30 days');
    v_end := v_start + interval '30 days';
    return query select 'free-' || to_char(v_start at time zone 'UTC', 'YYYY-MM-DD'), v_start, v_end;
    return;
  end if;

  v_start := date_trunc('month', v_now at time zone 'UTC') at time zone 'UTC';
  v_end := (date_trunc('month', v_now at time zone 'UTC') + interval '1 month') at time zone 'UTC';
  return query select to_char(v_now at time zone 'UTC', 'YYYY-MM'), v_start, v_end;
end;
$$;

create or replace function public.get_studio_quota_snapshot(p_user_id uuid default null::uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_caller_uid uuid := auth.uid();
  v_uid uuid;
  v_ent public.studio_user_entitlements%rowtype;
  v_quota public.studio_monthly_quotas%rowtype;
  v_period record;
  v_effective_tier text;
  v_site_breakdown jsonb;
begin
  if v_caller_uid is not null then
    v_uid := v_caller_uid;
  else
    v_uid := p_user_id;
  end if;

  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'UNAUTHORIZED');
  end if;

  insert into public.studio_user_entitlements (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select * into v_ent
  from public.studio_user_entitlements
  where user_id = v_uid;

  if v_ent.source in ('paddle', 'creem') and v_ent.period_end is not null and v_ent.period_end <= now() then
    v_effective_tier := 'free';
  else
    v_effective_tier := v_ent.plan_tier;
  end if;

  select * into v_period
  from public.studio_resolve_period_window(
    v_ent.source,
    v_ent.period_start,
    v_ent.period_end,
    coalesce(v_ent.free_cycle_anchor_at, v_ent.created_at)
  );

  insert into public.studio_monthly_quotas (user_id, period_key, period_start, period_end)
  values (v_uid, v_period.period_key, v_period.window_start, v_period.window_end)
  on conflict (user_id, period_key) do nothing;

  select * into v_quota
  from public.studio_monthly_quotas
  where user_id = v_uid and period_key = v_period.period_key;

  select coalesce(jsonb_agg(row_data), '[]'::jsonb) into v_site_breakdown
  from (
    select
      l.site_id,
      coalesce(s.name, l.normalized_domain, 'Workspace') as site_name,
      coalesce(l.normalized_domain, s.url, '') as domain,
      count(*) filter (where l.action_type = 'article') as articles_used,
      count(*) filter (where l.action_type = 'visual') as visuals_used,
      count(*) filter (where l.action_type = 'social_post') as social_posts_used
    from public.studio_usage_ledger l
    left join public.studio_sites s on s.id = l.site_id
    where l.user_id = v_uid and l.period_key = v_period.period_key
    group by l.site_id, s.name, s.url, l.normalized_domain
  ) row_data;

  return jsonb_build_object(
    'ok', true,
    'user_id', v_uid,
    'plan_tier', v_effective_tier,
    'source', v_ent.source,
    'status', v_ent.status,
    'billing_cycle', v_ent.billing_cycle,
    'period_key', v_quota.period_key,
    'period_start', v_quota.period_start,
    'period_end', v_quota.period_end,
    'selected_social_channels', coalesce(v_ent.selected_social_channels, '{}'),
    'usage', jsonb_build_object(
      'articles', v_quota.articles_used,
      'visuals', v_quota.visuals_used,
      'inline_edits', v_quota.inline_edits_used,
      'keyword_runs', v_quota.keyword_runs_used,
      'social_posts', v_quota.social_posts_used,
      'newsletters', v_quota.newsletters_used,
      'seo_audits_onpage', v_quota.seo_audits_onpage_used,
      'seo_audits_tech', v_quota.seo_audits_tech_used,
      'seo_audits_offpage', v_quota.seo_audits_offpage_used,
      'copilot_msgs', v_quota.copilot_msgs_used,
      'prompt_runs', v_quota.prompt_runs_used
    ),
    'bonus', jsonb_build_object(
      'articles', v_quota.bonus_articles,
      'visuals', v_quota.bonus_visuals
    ),
    'site_breakdown', v_site_breakdown
  );
end;
$function$;

create or replace function public.consume_studio_action_quota(
  p_user_id uuid,
  p_action text,
  p_amount integer default 1,
  p_limit integer default 0,
  p_normalized_domain text default null,
  p_domain_free_limit integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ent public.studio_user_entitlements%rowtype;
  v_quota public.studio_monthly_quotas%rowtype;
  v_dom public.studio_domain_free_usage%rowtype;
  v_period record;
  v_effective_tier text;
  v_current integer := 0;
  v_effective_limit integer := 0;
  v_dom_current integer := 0;
  v_clean_domain text := nullif(lower(trim(coalesce(p_normalized_domain, ''))), '');
  v_domain_period_key text := to_char(now() at time zone 'UTC', 'YYYY-MM');
begin
  if p_user_id is null or p_amount <= 0 then
    return jsonb_build_object('allowed', false, 'reason', 'INVALID_REQUEST');
  end if;

  insert into public.studio_user_entitlements (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  select * into v_ent
  from public.studio_user_entitlements
  where user_id = p_user_id
  for update;

  if v_ent.status = 'suspended' then
    return jsonb_build_object('allowed', false, 'reason', 'ACCOUNT_SUSPENDED', 'plan_tier', v_ent.plan_tier);
  end if;

  if v_ent.source in ('paddle', 'creem') and v_ent.period_end is not null and v_ent.period_end <= now() then
    v_effective_tier := 'free';
  else
    v_effective_tier := v_ent.plan_tier;
  end if;

  select * into v_period
  from public.studio_resolve_period_window(
    v_ent.source,
    v_ent.period_start,
    v_ent.period_end,
    coalesce(v_ent.free_cycle_anchor_at, v_ent.created_at)
  );

  insert into public.studio_monthly_quotas (user_id, period_key, period_start, period_end)
  values (p_user_id, v_period.period_key, v_period.window_start, v_period.window_end)
  on conflict (user_id, period_key) do nothing;

  select * into v_quota
  from public.studio_monthly_quotas
  where user_id = p_user_id and period_key = v_period.period_key
  for update;

  case p_action
    when 'article' then
      v_current := v_quota.articles_used;
      v_effective_limit := p_limit + v_quota.bonus_articles;
    when 'visual' then
      v_current := v_quota.visuals_used;
      v_effective_limit := p_limit + v_quota.bonus_visuals;
    when 'inline_edit' then
      v_current := v_quota.inline_edits_used;
      v_effective_limit := p_limit;
    when 'keyword_run' then
      v_current := v_quota.keyword_runs_used;
      v_effective_limit := p_limit;
    when 'social_post' then
      v_current := v_quota.social_posts_used;
      v_effective_limit := p_limit;
    when 'newsletter' then
      v_current := v_quota.newsletters_used;
      v_effective_limit := p_limit;
    when 'seo_audit_onpage' then
      v_current := v_quota.seo_audits_onpage_used;
      v_effective_limit := p_limit;
    when 'seo_audit_tech' then
      v_current := v_quota.seo_audits_tech_used;
      v_effective_limit := p_limit;
    when 'seo_audit_offpage' then
      v_current := v_quota.seo_audits_offpage_used;
      v_effective_limit := p_limit;
    when 'copilot_msg' then
      v_current := v_quota.copilot_msgs_used;
      v_effective_limit := p_limit;
    when 'prompt_run' then
      v_current := v_quota.prompt_runs_used;
      v_effective_limit := p_limit;
    else
      return jsonb_build_object('allowed', false, 'reason', 'INVALID_ACTION');
  end case;

  if v_effective_tier <> 'unlimited' then
    if v_current + p_amount > v_effective_limit then
      return jsonb_build_object(
        'allowed', false,
        'reason', 'QUOTA_EXCEEDED',
        'plan_tier', v_effective_tier,
        'action', p_action,
        'used', v_current,
        'limit', v_effective_limit,
        'remaining', greatest(0, v_effective_limit - v_current),
        'period_key', v_quota.period_key,
        'period_end', v_quota.period_end
      );
    end if;

    if v_effective_tier = 'free' and v_clean_domain is not null and p_domain_free_limit > 0
       and p_action in ('article', 'visual', 'keyword_run') then
      insert into public.studio_domain_free_usage (normalized_domain, period_key, distinct_user_ids)
      values (v_clean_domain, v_domain_period_key, array[p_user_id])
      on conflict (normalized_domain, period_key) do nothing;

      select * into v_dom
      from public.studio_domain_free_usage
      where normalized_domain = v_clean_domain and period_key = v_domain_period_key
      for update;

      v_dom_current := case p_action
        when 'article' then v_dom.free_articles_used
        when 'visual' then v_dom.free_visuals_used
        when 'keyword_run' then v_dom.free_keyword_runs_used
        else 0
      end;

      if v_dom_current + p_amount > p_domain_free_limit then
        return jsonb_build_object(
          'allowed', false,
          'reason', 'DOMAIN_FREE_LIMIT_REACHED',
          'plan_tier', v_effective_tier,
          'action', p_action,
          'used', v_dom_current,
          'limit', p_domain_free_limit,
          'period_end', v_quota.period_end
        );
      end if;

      update public.studio_domain_free_usage
      set
        free_articles_used = free_articles_used + case when p_action = 'article' then p_amount else 0 end,
        free_visuals_used = free_visuals_used + case when p_action = 'visual' then p_amount else 0 end,
        free_keyword_runs_used = free_keyword_runs_used + case when p_action = 'keyword_run' then p_amount else 0 end,
        distinct_user_ids = case
          when p_user_id = any(distinct_user_ids) then distinct_user_ids
          else array_append(distinct_user_ids, p_user_id)
        end
      where normalized_domain = v_clean_domain and period_key = v_domain_period_key;
    end if;
  end if;

  update public.studio_monthly_quotas
  set
    articles_used = articles_used + case when p_action = 'article' then p_amount else 0 end,
    visuals_used = visuals_used + case when p_action = 'visual' then p_amount else 0 end,
    inline_edits_used = inline_edits_used + case when p_action = 'inline_edit' then p_amount else 0 end,
    keyword_runs_used = keyword_runs_used + case when p_action = 'keyword_run' then p_amount else 0 end,
    social_posts_used = social_posts_used + case when p_action = 'social_post' then p_amount else 0 end,
    newsletters_used = newsletters_used + case when p_action = 'newsletter' then p_amount else 0 end,
    seo_audits_onpage_used = seo_audits_onpage_used + case when p_action = 'seo_audit_onpage' then p_amount else 0 end,
    seo_audits_tech_used = seo_audits_tech_used + case when p_action = 'seo_audit_tech' then p_amount else 0 end,
    seo_audits_offpage_used = seo_audits_offpage_used + case when p_action = 'seo_audit_offpage' then p_amount else 0 end,
    copilot_msgs_used = copilot_msgs_used + case when p_action = 'copilot_msg' then p_amount else 0 end,
    prompt_runs_used = prompt_runs_used + case when p_action = 'prompt_run' then p_amount else 0 end
  where id = v_quota.id;

  return jsonb_build_object(
    'allowed', true,
    'unlimited', (v_effective_tier = 'unlimited'),
    'plan_tier', v_effective_tier,
    'action', p_action,
    'used', v_current + p_amount,
    'limit', case when v_effective_tier = 'unlimited' then -1 else v_effective_limit end,
    'remaining', case when v_effective_tier = 'unlimited' then -1 else greatest(0, v_effective_limit - (v_current + p_amount)) end,
    'period_key', v_quota.period_key,
    'period_end', v_quota.period_end
  );
end;
$$;

revoke all on function public.consume_studio_action_quota(uuid, text, integer, integer, text, integer) from public, anon, authenticated;
grant execute on function public.consume_studio_action_quota(uuid, text, integer, integer, text, integer) to service_role;

commit;
