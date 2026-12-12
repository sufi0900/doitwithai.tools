-- Admin Studio Monetization, 1-Click Plan Override, Quota Adjustment & Pooled AI Key Vault RPCs
-- Uses the existing X-Studio-Admin-Directory-Key SHA-256 verification pattern so Admin Studio
-- requires zero service_role keys while keeping all billing and key tables strictly private.
begin;

create or replace function studio_admin_private.assert_directory_key()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  request_key text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-studio-admin-directory-key';
begin
  if auth.uid() is not null
     or request_key is null
     or request_key !~ '^[a-f0-9]{64}$'
     or not exists (
       select 1
       from studio_admin_private.account_directory_key as credential
       where credential.slot
         and credential.digest = sha256(convert_to(request_key, 'UTF8'))
     ) then
    raise exception 'Owner access required.' using errcode = '42501';
  end if;
end;
$$;

-- 1. Monetization Overview: tier breakdown, Free vs Paid split, monthly usage totals, domain watchlist, masked AI keys
create or replace function public.studio_admin_monetization_overview_v1()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_period_key text := to_char(now() at time zone 'UTC', 'YYYY-MM');
  v_total_auth_users bigint := 0;
  v_tiers jsonb;
  v_usage jsonb;
  v_domain_watch jsonb;
  v_keys jsonb;
begin
  perform studio_admin_private.assert_directory_key();

  select count(*) into v_total_auth_users from auth.users;

  with ent as (
    select plan_tier, status, source
    from public.studio_user_entitlements
  ),
  counts as (
    select
      count(*) filter (where plan_tier = 'starter' and status in ('active', 'trialing')) as starter_active,
      count(*) filter (where plan_tier = 'pro' and status in ('active', 'trialing')) as pro_active,
      count(*) filter (where plan_tier = 'agency' and status in ('active', 'trialing')) as agency_active,
      count(*) filter (where plan_tier = 'unlimited' and status in ('active', 'trialing')) as unlimited_active,
      count(*) filter (where source = 'paddle' and status in ('active', 'trialing')) as paddle_active,
      count(*) filter (where source = 'admin_override') as admin_overrides,
      count(*) filter (where status = 'past_due') as past_due_count
    from ent
  )
  select jsonb_build_object(
    'totalUsers', v_total_auth_users,
    'paidActive', (starter_active + pro_active + agency_active),
    'freeUsers', greatest(0, v_total_auth_users - (starter_active + pro_active + agency_active + unlimited_active)),
    'starter', starter_active,
    'pro', pro_active,
    'agency', agency_active,
    'unlimited', unlimited_active,
    'paddleActive', paddle_active,
    'adminOverrides', admin_overrides,
    'pastDue', past_due_count,
    'estimatedMrrUsd', (starter_active * 9) + (pro_active * 19) + (agency_active * 49)
  )
  into v_tiers
  from counts;

  select jsonb_build_object(
    'periodKey', v_period_key,
    'articles', coalesce(sum(articles_used), 0),
    'inlineEdits', coalesce(sum(inline_edits_used), 0),
    'visuals', coalesce(sum(visuals_used), 0),
    'keywordRuns', coalesce(sum(keyword_runs_used), 0),
    'socialPosts', coalesce(sum(social_posts_used), 0),
    'newsletters', coalesce(sum(newsletters_used), 0),
    'seoAudits', coalesce(sum(seo_audits_onpage_used + seo_audits_tech_used + seo_audits_offpage_used), 0),
    'copilotMsgs', coalesce(sum(copilot_msgs_used), 0),
    'activeQuotaUsers', count(*)
  )
  into v_usage
  from public.studio_monthly_quotas
  where period_key = v_period_key;

  select coalesce(jsonb_agg(row_to_json(d) order by d.articles_used desc, d.updated_at desc), '[]'::jsonb)
  into v_domain_watch
  from (
    select
      root_domain as "rootDomain",
      period_key as "periodKey",
      articles_used as "articlesUsed",
      visuals_used as "visualsUsed",
      keyword_runs_used as "keywordRunsUsed",
      distinct_accounts_count as "distinctAccounts",
      updated_at as "updatedAt"
    from public.studio_domain_free_usage
    where period_key = v_period_key
    order by articles_used desc, distinct_accounts_count desc
    limit 25
  ) d;

  select coalesce(jsonb_agg(row_to_json(k) order by k.lane asc, k.priority asc, k.created_at desc), '[]'::jsonb)
  into v_keys
  from (
    select
      id,
      provider,
      lane,
      label,
      model_override as "modelOverride",
      status,
      priority,
      monthly_budget_usd as "monthlyBudgetUsd",
      rpm_limit as "rpmLimit",
      rpd_limit as "rpdLimit",
      error_count_1h as "errorCount1h",
      last_429_at as "last429At",
      last_used_at as "lastUsedAt",
      created_at as "createdAt"
    from public.studio_ai_provider_keys
    order by lane asc, priority asc, created_at desc
    limit 100
  ) k;

  return jsonb_build_object(
    'asOf', now(),
    'tiers', v_tiers,
    'monthlyUsage', v_usage,
    'domainWatchlist', v_domain_watch,
    'aiKeys', v_keys
  );
end;
$$;

-- 2. Inspect any user's live entitlement + quota snapshot
create or replace function public.studio_admin_get_user_billing_v1(p_target_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_snapshot jsonb;
  v_ent record;
begin
  perform studio_admin_private.assert_directory_key();

  if p_target_user_id is null then
    raise exception 'Target user ID required.' using errcode = '22023';
  end if;

  v_snapshot := public.get_studio_quota_snapshot(p_target_user_id);

  select
    plan_tier,
    billing_cycle,
    source,
    status,
    provider,
    provider_subscription_id,
    admin_note,
    updated_at
  into v_ent
  from public.studio_user_entitlements
  where user_id = p_target_user_id;

  return jsonb_build_object(
    'userId', p_target_user_id,
    'snapshot', v_snapshot,
    'entitlement', case
      when v_ent.plan_tier is null then jsonb_build_object(
        'planTier', 'free',
        'billingCycle', 'monthly',
        'source', 'system_default',
        'status', 'active',
        'provider', null,
        'providerSubscriptionId', null,
        'adminNote', null,
        'updatedAt', null
      )
      else jsonb_build_object(
        'planTier', v_ent.plan_tier,
        'billingCycle', v_ent.billing_cycle,
        'source', v_ent.source,
        'status', v_ent.status,
        'provider', v_ent.provider,
        'providerSubscriptionId', v_ent.provider_subscription_id,
        'adminNote', v_ent.admin_note,
        'updatedAt', v_ent.updated_at
      )
    end
  );
end;
$$;

-- 3. 1-Click Plan Override (free | starter | pro | agency | unlimited)
create or replace function public.studio_admin_set_user_plan_v1(
  p_target_user_id uuid,
  p_plan_tier text,
  p_status text default 'active',
  p_admin_actor text default 'owner',
  p_note text default null,
  p_clear_override boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform studio_admin_private.assert_directory_key();
  return public.admin_set_studio_plan(
    p_target_user_id,
    p_plan_tier,
    p_status,
    p_admin_actor,
    p_note,
    p_clear_override
  );
end;
$$;

-- 4. 1-Click Quota Reset / Bonus Articles & Visuals
create or replace function public.studio_admin_adjust_user_quota_v1(
  p_target_user_id uuid,
  p_reset_monthly boolean default false,
  p_bonus_articles integer default 0,
  p_bonus_visuals integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform studio_admin_private.assert_directory_key();
  return public.admin_adjust_studio_quota(
    p_target_user_id,
    p_reset_monthly,
    p_bonus_articles,
    p_bonus_visuals
  );
end;
$$;

-- 5. Add Encrypted AI Provider Key to Pool
create or replace function public.studio_admin_upsert_ai_key_v1(
  p_provider text,
  p_lane text,
  p_label text,
  p_encrypted_secret text,
  p_model_override text default null,
  p_priority integer default 10,
  p_monthly_budget_usd numeric default null,
  p_rpm_limit integer default null,
  p_rpd_limit integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform studio_admin_private.assert_directory_key();

  if p_provider not in ('gemini', 'openai', 'anthropic', 'openrouter', 'cloudflare', 'fal', 'other') then
    raise exception 'Unsupported provider.' using errcode = '22023';
  end if;
  if p_lane not in ('free_lane', 'paid_lane', 'fallback') then
    raise exception 'Unsupported traffic lane.' using errcode = '22023';
  end if;
  if p_label is null or length(btrim(p_label)) = 0 or length(p_label) > 120 then
    raise exception 'Invalid key label.' using errcode = '22023';
  end if;
  if p_encrypted_secret is null or left(p_encrypted_secret, 3) <> 'v1:' then
    raise exception 'Encrypted secret must use v1 AES-256-GCM envelope.' using errcode = '22023';
  end if;

  insert into public.studio_ai_provider_keys (
    provider,
    lane,
    label,
    encrypted_secret,
    model_override,
    status,
    priority,
    monthly_budget_usd,
    rpm_limit,
    rpd_limit
  ) values (
    p_provider,
    p_lane,
    btrim(p_label),
    p_encrypted_secret,
    nullif(btrim(coalesce(p_model_override, '')), ''),
    'active',
    greatest(1, least(coalesce(p_priority, 10), 1000)),
    p_monthly_budget_usd,
    p_rpm_limit,
    p_rpd_limit
  )
  returning id into v_id;

  return jsonb_build_object(
    'ok', true,
    'id', v_id,
    'provider', p_provider,
    'lane', p_lane,
    'label', btrim(p_label),
    'status', 'active'
  );
end;
$$;

-- 6. Toggle AI Provider Key Status (active | paused | disabled)
create or replace function public.studio_admin_toggle_ai_key_v1(
  p_key_id uuid,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated uuid;
begin
  perform studio_admin_private.assert_directory_key();

  if p_key_id is null or p_status not in ('active', 'paused', 'disabled') then
    raise exception 'Invalid key ID or status.' using errcode = '22023';
  end if;

  update public.studio_ai_provider_keys
  set status = p_status,
      error_count_1h = case when p_status = 'active' then 0 else error_count_1h end,
      updated_at = now()
  where id = p_key_id
  returning id into v_updated;

  if v_updated is null then
    return null;
  end if;

  return jsonb_build_object('ok', true, 'id', v_updated, 'status', p_status);
end;
$$;

grant execute on function public.studio_admin_monetization_overview_v1() to anon;
grant execute on function public.studio_admin_get_user_billing_v1(uuid) to anon;
grant execute on function public.studio_admin_set_user_plan_v1(uuid, text, text, text, text, boolean) to anon;
grant execute on function public.studio_admin_adjust_user_quota_v1(uuid, boolean, integer, integer) to anon;
grant execute on function public.studio_admin_upsert_ai_key_v1(text, text, text, text, text, integer, numeric, integer, integer) to anon;
grant execute on function public.studio_admin_toggle_ai_key_v1(uuid, text) to anon;

commit;
