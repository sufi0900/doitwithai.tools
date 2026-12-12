-- Fix 1: studio_admin_monetization_overview_v1() ORDER BY aliased column names ("articlesUsed", "updatedAt", "createdAt")
-- Fix 2: studio_admin_private.account_directory_v2() plan mapping for Starter / Pro / Agency / Unlimited tiers
begin;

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

  select count(*) into v_total_auth_users
  from auth.users
  where deleted_at is null
    and is_anonymous is not true;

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

  select coalesce(jsonb_agg(row_to_json(d) order by d."articlesUsed" desc, d."updatedAt" desc), '[]'::jsonb)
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

  select coalesce(jsonb_agg(row_to_json(k) order by k.lane asc, k.priority asc, k."createdAt" desc), '[]'::jsonb)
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

create or replace function studio_admin_private.account_directory_v2(
  p_page integer,
  p_search text default null,
  p_sort text default 'last_signed_in'
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  request_key text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-studio-admin-directory-key';
  as_of timestamptz := statement_timestamp();
  clean_search text := nullif(btrim(left(coalesce(p_search, ''), 120)), '');
  sort_mode text := case when p_sort in ('last_signed_in', 'newest', 'most_active') then p_sort else 'last_signed_in' end;
  result jsonb;
begin
  if auth.uid() is not null or request_key is null or request_key !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from studio_admin_private.account_directory_key as credential
    where credential.slot and credential.digest = sha256(convert_to(request_key, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Studio Admin directory access denied';
  end if;

  if p_page is null or p_page not between 1 and 1000000 then
    raise invalid_parameter_value using message = 'Invalid directory page';
  end if;

  with base_users as (
    select
      u.id,
      u.email,
      u.email_confirmed_at,
      u.created_at,
      u.last_sign_in_at,
      left(coalesce(
        case when jsonb_typeof(u.raw_user_meta_data -> 'full_name') = 'string'
          then nullif(btrim(u.raw_user_meta_data ->> 'full_name'), '') end,
        case when jsonb_typeof(u.raw_user_meta_data -> 'name') = 'string'
          then nullif(btrim(u.raw_user_meta_data ->> 'name'), '') end
      ), 160) as display_name
    from auth.users as u
    where u.deleted_at is null
      and u.is_anonymous is not true
      and u.last_sign_in_at is not null
  ), filtered as (
    select *
    from base_users b
    where clean_search is null
      or coalesce(b.display_name, '') ilike ('%' || clean_search || '%')
      or coalesce(b.email, '') ilike ('%' || clean_search || '%')
      or b.id::text ilike ('%' || clean_search || '%')
  ), enriched as (
    select
      f.*,
      coalesce((
        select case lower(coalesce(e.plan_tier, 'free'))
          when 'unlimited' then 'Unlimited'
          when 'agency' then 'Agency'
          when 'pro' then 'Pro'
          when 'starter' then 'Starter'
          when 'pro_creator' then 'Pro Creator'
          when 'pro_plus' then 'Pro Plus'
          else 'Free'
        end
        from public.studio_user_entitlements e
        where e.user_id = f.id
          and (e.status in ('active', 'trialing') or e.source = 'admin_override')
          and (e.period_end is null or e.period_end > as_of)
        limit 1
      ), 'Free') as plan,
      (select count(*) from public.studio_sites s where s.user_id = f.id
        and coalesce(s.audit_snapshot->>'workspaceType', '') <> 'brand_profile'
        and s.url not like 'profile://%') as websites_count,
      (select count(*) from public.studio_sites s where s.user_id = f.id
        and (coalesce(s.audit_snapshot->>'workspaceType', '') = 'brand_profile' or s.url like 'profile://%')) as brand_profiles_count,
      (select count(*) from public.writer_cloud_projects w where w.user_id = f.id
        and nullif(btrim(coalesce(w.payload->>'trashedAt', '')), '') is null) as articles_count,
      (select count(*) from public.studio_private_documents d where d.user_id = f.id
        and d.kind = 'social_draft') as social_posts_count,
      (select count(*) from public.studio_usage_ledger l where l.user_id = f.id) as llm_calls
    from filtered f
  ), ranked as (
    select
      e.*,
      row_number() over (
        order by
          case when sort_mode = 'most_active' then (e.articles_count * 5 + e.social_posts_count * 3 + e.websites_count * 2 + e.brand_profiles_count * 2 + e.llm_calls) else 0 end desc,
          case when sort_mode = 'newest' then e.created_at else e.last_sign_in_at end desc,
          e.id desc
      ) as rn
    from enriched e
  ), page as (
    select *
    from ranked
    where rn > ((p_page - 1) * 25) and rn <= (p_page * 25 + 1)
  ), display_rows as (
    select
      p.*,
      (
        select coalesce(jsonb_agg(distinct i.provider order by i.provider), '[]'::jsonb)
        from auth.identities as i
        where i.user_id = p.id
      ) as providers
    from page p
    order by p.rn asc
    limit 25
  )
  select jsonb_build_object(
    'totalMatches', (select count(*) from filtered),
    'hasMore', (select count(*) > 25 from page),
    'accounts', coalesce(jsonb_agg(jsonb_build_object(
      'id', d.id,
      'name', d.display_name,
      'email', d.email,
      'emailVerified', d.email_confirmed_at is not null,
      'providers', d.providers,
      'createdAt', d.created_at,
      'lastSignedInAt', d.last_sign_in_at,
      'plan', d.plan,
      'websitesCount', d.websites_count,
      'brandProfilesCount', d.brand_profiles_count,
      'articlesCount', d.articles_count,
      'socialPostsCount', d.social_posts_count,
      'llmCalls', d.llm_calls
    ) order by d.rn asc), '[]'::jsonb)
  )
  into result
  from display_rows d;

  return result;
end;
$$;

grant execute on function public.studio_admin_monetization_overview_v1() to anon;

commit;
