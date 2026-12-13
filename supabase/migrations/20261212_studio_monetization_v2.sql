-- Phase 1: DoItWithAI Studio Monetization V2 (4+1 Tiers: free, starter, pro, agency, unlimited)
-- Zero-Trust Atomic Monthly Quotas, Anti-Domain-Recycling Ledger, Encrypted Pooled AI Key Vault,
-- Paddle Webhook Idempotency, and Admin Studio 1-Click Override RPCs.

begin;

-- 1. Upgrade studio_user_entitlements to 4+1 Tier Model + Admin Override Support
do $$
declare
  v_constraint_name text;
begin
  select conname into v_constraint_name
  from pg_constraint
  where conrelid = 'public.studio_user_entitlements'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) ilike '%plan_tier%';

  if v_constraint_name is not null then
    execute format('alter table public.studio_user_entitlements drop constraint %I', v_constraint_name);
  end if;
end $$;

update public.studio_user_entitlements
set plan_tier = case
  when plan_tier in ('pro_creator', 'pro_plus') then 'pro'
  when plan_tier in ('free', 'starter', 'pro', 'agency', 'unlimited') then plan_tier
  else 'free'
end;

alter table public.studio_user_entitlements
  add constraint studio_user_entitlements_plan_tier_check
    check (plan_tier in ('free', 'starter', 'pro', 'agency', 'unlimited')),
  add column if not exists source text not null default 'default_free'
    check (source in ('default_free', 'paddle', 'admin_override')),
  add column if not exists status text not null default 'active'
    check (status in ('active', 'trialing', 'past_due', 'canceled', 'paused', 'suspended')),
  add column if not exists admin_note text not null default '',
  add column if not exists admin_updated_by text,
  add column if not exists selected_social_channels text[] not null default '{}',
  add column if not exists last_site_swap_at timestamptz,
  add column if not exists has_used_intro_promo boolean not null default false;

create index if not exists studio_user_entitlements_tier_status_idx
  on public.studio_user_entitlements (plan_tier, status, updated_at desc);

-- 2. Append-Only Monthly Quota Buckets (Account-Level Shared Pool; deleting drafts never decrements)
create table if not exists public.studio_monthly_quotas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_key text not null,
  period_start timestamptz not null default date_trunc('month', now()),
  period_end timestamptz not null default (date_trunc('month', now()) + interval '1 month'),
  articles_used integer not null default 0 check (articles_used >= 0),
  visuals_used integer not null default 0 check (visuals_used >= 0),
  inline_edits_used integer not null default 0 check (inline_edits_used >= 0),
  keyword_runs_used integer not null default 0 check (keyword_runs_used >= 0),
  social_posts_used integer not null default 0 check (social_posts_used >= 0),
  newsletters_used integer not null default 0 check (newsletters_used >= 0),
  seo_audits_onpage_used integer not null default 0 check (seo_audits_onpage_used >= 0),
  seo_audits_tech_used integer not null default 0 check (seo_audits_tech_used >= 0),
  seo_audits_offpage_used integer not null default 0 check (seo_audits_offpage_used >= 0),
  copilot_msgs_used integer not null default 0 check (copilot_msgs_used >= 0),
  prompt_runs_used integer not null default 0 check (prompt_runs_used >= 0),
  bonus_articles integer not null default 0 check (bonus_articles >= 0),
  bonus_visuals integer not null default 0 check (bonus_visuals >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, period_key)
);

drop trigger if exists studio_monthly_quotas_updated_at_trg on public.studio_monthly_quotas;
create trigger studio_monthly_quotas_updated_at_trg
  before update on public.studio_monthly_quotas
  for each row
  execute function public.studio_set_updated_at();

create index if not exists studio_monthly_quotas_user_period_idx
  on public.studio_monthly_quotas (user_id, period_key desc);

alter table public.studio_monthly_quotas enable row level security;
revoke all on public.studio_monthly_quotas from public, anon;
revoke insert, update, delete on public.studio_monthly_quotas from authenticated;
grant select on public.studio_monthly_quotas to authenticated;
grant all on public.studio_monthly_quotas to service_role;

drop policy if exists studio_monthly_quotas_owner_read on public.studio_monthly_quotas;
create policy studio_monthly_quotas_owner_read on public.studio_monthly_quotas
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Upgrade studio_usage_ledger for Per-Site Breakdown, Cost Telemetry & Zero-Trust RLS
alter table public.studio_usage_ledger
  add column if not exists normalized_domain text,
  add column if not exists ip_hash text,
  add column if not exists provider text not null default 'gemini',
  add column if not exists lane text not null default 'free_lane',
  add column if not exists plan_tier text not null default 'free',
  add column if not exists period_key text;

create index if not exists studio_usage_ledger_user_period_idx
  on public.studio_usage_ledger (user_id, period_key, created_at desc);

create index if not exists studio_usage_ledger_domain_created_idx
  on public.studio_usage_ledger (normalized_domain, created_at desc)
  where normalized_domain is not null;

-- Tighten RLS: authenticated users can read their own logs, never forge inserts
drop policy if exists studio_usage_ledger_owner_insert on public.studio_usage_ledger;
revoke insert, update, delete on public.studio_usage_ledger from authenticated;
grant select on public.studio_usage_ledger to authenticated;
grant all on public.studio_usage_ledger to service_role;

-- 4. Anti-Domain-Recycling Ledger (prevents multiple Free accounts farming the same website)
create table if not exists public.studio_domain_free_usage (
  normalized_domain text not null,
  period_key text not null,
  free_articles_used integer not null default 0 check (free_articles_used >= 0),
  free_visuals_used integer not null default 0 check (free_visuals_used >= 0),
  free_keyword_runs_used integer not null default 0 check (free_keyword_runs_used >= 0),
  distinct_user_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (normalized_domain, period_key)
);

drop trigger if exists studio_domain_free_usage_updated_at_trg on public.studio_domain_free_usage;
create trigger studio_domain_free_usage_updated_at_trg
  before update on public.studio_domain_free_usage
  for each row
  execute function public.studio_set_updated_at();

alter table public.studio_domain_free_usage enable row level security;
revoke all on public.studio_domain_free_usage from public, anon, authenticated;
grant all on public.studio_domain_free_usage to service_role;

-- 5. Central Encrypted Pooled AI Key Vault (managed exclusively via Admin Studio)
create table if not exists public.studio_ai_provider_keys (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('gemini', 'openai', 'anthropic', 'openrouter', 'cloudflare', 'fal', 'other')),
  label text not null,
  key_hint text not null default '',
  encrypted_key text not null,
  lane text not null default 'free_lane' check (lane in ('free_lane', 'paid_lane', 'fallback')),
  priority integer not null default 100,
  monthly_budget_usd numeric(10,2),
  spent_usd_micros bigint not null default 0 check (spent_usd_micros >= 0),
  error_429_count integer not null default 0 check (error_429_count >= 0),
  last_used_at timestamptz,
  last_error_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists studio_ai_provider_keys_updated_at_trg on public.studio_ai_provider_keys;
create trigger studio_ai_provider_keys_updated_at_trg
  before update on public.studio_ai_provider_keys
  for each row
  execute function public.studio_set_updated_at();

create index if not exists studio_ai_provider_keys_lane_active_idx
  on public.studio_ai_provider_keys (lane, is_active, priority asc);

alter table public.studio_ai_provider_keys enable row level security;
revoke all on public.studio_ai_provider_keys from public, anon, authenticated;
grant all on public.studio_ai_provider_keys to service_role;

-- 6. Paddle Webhook Idempotency Log
create table if not exists public.studio_paddle_webhook_events (
  event_id text primary key,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);

alter table public.studio_paddle_webhook_events enable row level security;
revoke all on public.studio_paddle_webhook_events from public, anon, authenticated;
grant all on public.studio_paddle_webhook_events to service_role;

-- 7. Helper: Compute Current Billing Period Window for a User
create or replace function public.studio_resolve_period_window(
  p_source text,
  p_period_start timestamptz,
  p_period_end timestamptz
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
begin
  if p_source = 'paddle' and p_period_start is not null and p_period_end is not null and p_period_end > v_now then
    v_start := p_period_start;
    v_end := p_period_end;
    return query select to_char(v_start at time zone 'UTC', 'YYYY-MM-DD'), v_start, v_end;
    return;
  end if;

  v_start := date_trunc('month', v_now at time zone 'UTC') at time zone 'UTC';
  v_end := (date_trunc('month', v_now at time zone 'UTC') + interval '1 month') at time zone 'UTC';
  return query select to_char(v_now at time zone 'UTC', 'YYYY-MM'), v_start, v_end;
end;
$$;

-- 8. Zero-Trust Quota Snapshot RPC (safe for authenticated self-read & service_role admin read)
create or replace function public.get_studio_quota_snapshot(
  p_user_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller_uid uuid := auth.uid();
  v_uid uuid;
  v_ent public.studio_user_entitlements%rowtype;
  v_quota public.studio_monthly_quotas%rowtype;
  v_period record;
  v_effective_tier text;
  v_site_breakdown jsonb;
begin
  -- Authenticated callers may ONLY inspect their own quota; service_role may pass p_user_id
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

  -- Expire lapsed Paddle subscriptions without touching admin_override
  if v_ent.source = 'paddle' and v_ent.period_end is not null and v_ent.period_end <= now() then
    v_effective_tier := 'free';
  else
    v_effective_tier := v_ent.plan_tier;
  end if;

  select * into v_period
  from public.studio_resolve_period_window(v_ent.source, v_ent.period_start, v_ent.period_end);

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
      coalesce(l.normalized_domain, s.domain, '') as domain,
      count(*) filter (where l.action_type = 'article') as articles_used,
      count(*) filter (where l.action_type = 'visual') as visuals_used,
      count(*) filter (where l.action_type = 'social_post') as social_posts_used
    from public.studio_usage_ledger l
    left join public.studio_sites s on s.id = l.site_id
    where l.user_id = v_uid and l.period_key = v_period.period_key
    group by l.site_id, s.name, s.domain, l.normalized_domain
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
$$;

revoke all on function public.get_studio_quota_snapshot(uuid) from public, anon;
grant execute on function public.get_studio_quota_snapshot(uuid) to authenticated, service_role;

-- 9. Atomic Zero-Trust Quota Consumption RPC (service_role ONLY — prevents multi-tab race & client spoofing)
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

  if v_ent.source = 'paddle' and v_ent.period_end is not null and v_ent.period_end <= now() then
    v_effective_tier := 'free';
  else
    v_effective_tier := v_ent.plan_tier;
  end if;

  select * into v_period
  from public.studio_resolve_period_window(v_ent.source, v_ent.period_start, v_ent.period_end);

  insert into public.studio_monthly_quotas (user_id, period_key, period_start, period_end)
  values (p_user_id, v_period.period_key, v_period.window_start, v_period.window_end)
  on conflict (user_id, period_key) do nothing;

  select * into v_quota
  from public.studio_monthly_quotas
  where user_id = p_user_id and period_key = v_period.period_key
  for update;

  -- Map current bucket and bonus allowance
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

  -- Enforce quota for all non-unlimited tiers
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

    -- Anti-domain-recycling check for Free accounts
    if v_effective_tier = 'free' and v_clean_domain is not null and p_domain_free_limit > 0
       and p_action in ('article', 'visual', 'keyword_run') then
      insert into public.studio_domain_free_usage (normalized_domain, period_key, distinct_user_ids)
      values (v_clean_domain, v_quota.period_key, array[p_user_id])
      on conflict (normalized_domain, period_key) do nothing;

      select * into v_dom
      from public.studio_domain_free_usage
      where normalized_domain = v_clean_domain and period_key = v_quota.period_key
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
      where normalized_domain = v_clean_domain and period_key = v_quota.period_key;
    end if;
  end if;

  -- Increment counter atomically (even for unlimited so Admin Studio sees accurate telemetry)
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

-- 10. Admin Studio 1-Click Plan Override RPC (service_role ONLY)
create or replace function public.admin_set_studio_plan(
  p_target_user_id uuid,
  p_plan_tier text,
  p_status text default 'active',
  p_admin_actor text default 'admin',
  p_note text default '',
  p_clear_override boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_source text;
  v_row public.studio_user_entitlements%rowtype;
begin
  if p_target_user_id is null then
    return jsonb_build_object('ok', false, 'reason', 'INVALID_USER');
  end if;

  if p_plan_tier not in ('free', 'starter', 'pro', 'agency', 'unlimited') then
    return jsonb_build_object('ok', false, 'reason', 'INVALID_PLAN_TIER');
  end if;

  v_source := case when p_clear_override then 'default_free' else 'admin_override' end;

  insert into public.studio_user_entitlements (
    user_id, plan_tier, source, status, admin_note, admin_updated_by, period_start, period_end
  )
  values (
    p_target_user_id,
    p_plan_tier,
    v_source,
    coalesce(nullif(p_status, ''), 'active'),
    coalesce(p_note, ''),
    coalesce(nullif(p_admin_actor, ''), 'admin'),
    now(),
    null
  )
  on conflict (user_id) do update
  set
    plan_tier = excluded.plan_tier,
    source = excluded.source,
    status = excluded.status,
    admin_note = excluded.admin_note,
    admin_updated_by = excluded.admin_updated_by,
    period_end = case when excluded.source = 'admin_override' then null else public.studio_user_entitlements.period_end end
  returning * into v_row;

  return jsonb_build_object(
    'ok', true,
    'user_id', v_row.user_id,
    'plan_tier', v_row.plan_tier,
    'source', v_row.source,
    'status', v_row.status,
    'admin_note', v_row.admin_note,
    'admin_updated_by', v_row.admin_updated_by,
    'updated_at', v_row.updated_at
  );
end;
$$;

revoke all on function public.admin_set_studio_plan(uuid, text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.admin_set_studio_plan(uuid, text, text, text, text, boolean) to service_role;

-- 11. Admin Studio 1-Click Quota Reset & Bonus Credits RPC (service_role ONLY)
create or replace function public.admin_adjust_studio_quota(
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
declare
  v_ent public.studio_user_entitlements%rowtype;
  v_period record;
  v_quota public.studio_monthly_quotas%rowtype;
begin
  if p_target_user_id is null then
    return jsonb_build_object('ok', false, 'reason', 'INVALID_USER');
  end if;

  insert into public.studio_user_entitlements (user_id)
  values (p_target_user_id)
  on conflict (user_id) do nothing;

  select * into v_ent
  from public.studio_user_entitlements
  where user_id = p_target_user_id;

  select * into v_period
  from public.studio_resolve_period_window(v_ent.source, v_ent.period_start, v_ent.period_end);

  insert into public.studio_monthly_quotas (user_id, period_key, period_start, period_end)
  values (p_target_user_id, v_period.period_key, v_period.window_start, v_period.window_end)
  on conflict (user_id, period_key) do nothing;

  if p_reset_monthly then
    update public.studio_monthly_quotas
    set
      articles_used = 0,
      visuals_used = 0,
      inline_edits_used = 0,
      keyword_runs_used = 0,
      social_posts_used = 0,
      newsletters_used = 0,
      seo_audits_onpage_used = 0,
      seo_audits_tech_used = 0,
      seo_audits_offpage_used = 0,
      copilot_msgs_used = 0,
      prompt_runs_used = 0
    where user_id = p_target_user_id and period_key = v_period.period_key;
  end if;

  if coalesce(p_bonus_articles, 0) <> 0 or coalesce(p_bonus_visuals, 0) <> 0 then
    update public.studio_monthly_quotas
    set
      bonus_articles = greatest(0, bonus_articles + coalesce(p_bonus_articles, 0)),
      bonus_visuals = greatest(0, bonus_visuals + coalesce(p_bonus_visuals, 0))
    where user_id = p_target_user_id and period_key = v_period.period_key;
  end if;

  select * into v_quota
  from public.studio_monthly_quotas
  where user_id = p_target_user_id and period_key = v_period.period_key;

  return jsonb_build_object(
    'ok', true,
    'user_id', p_target_user_id,
    'period_key', v_quota.period_key,
    'articles_used', v_quota.articles_used,
    'visuals_used', v_quota.visuals_used,
    'bonus_articles', v_quota.bonus_articles,
    'bonus_visuals', v_quota.bonus_visuals
  );
end;
$$;

revoke all on function public.admin_adjust_studio_quota(uuid, boolean, integer, integer) from public, anon, authenticated;
grant execute on function public.admin_adjust_studio_quota(uuid, boolean, integer, integer) to service_role;

commit;
