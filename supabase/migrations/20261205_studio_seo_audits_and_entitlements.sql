-- Phase S1: High-Scale Studio SEO Audit History, Off-Page Backlinks & Outreach CRM,
-- and Zero-Trust Monetization Entitlements + Atomic Credit Consumption RPC.

-- 1. Server-Authoritative User Entitlements (writable only by service_role webhooks)
create table if not exists public.studio_user_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'pro_creator', 'pro_plus', 'agency')),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'yearly')),
  articles_used_period integer not null default 0 check (articles_used_period >= 0),
  ai_patches_used_period integer not null default 0 check (ai_patches_used_period >= 0),
  technical_fixes_used_period integer not null default 0 check (technical_fixes_used_period >= 0),
  offpage_packs_used_period integer not null default 0 check (offpage_packs_used_period >= 0),
  period_start timestamptz not null default now(),
  period_end timestamptz,
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger studio_user_entitlements_updated_at_trg
  before update on public.studio_user_entitlements
  for each row
  execute function public.studio_set_updated_at();

alter table public.studio_user_entitlements enable row level security;
revoke all on public.studio_user_entitlements from anon;
revoke insert, update, delete on public.studio_user_entitlements from authenticated;
grant select on public.studio_user_entitlements to authenticated;

create policy studio_user_entitlements_owner_read on public.studio_user_entitlements
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- 2. Private Token & Cost Ledger (for unit-economics tracking & abuse circuit breaking)
create table if not exists public.studio_usage_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid references public.studio_sites(id) on delete set null,
  action_type text not null,
  model text not null default 'gemini-2.5-flash',
  prompt_tokens integer not null default 0 check (prompt_tokens >= 0),
  completion_tokens integer not null default 0 check (completion_tokens >= 0),
  estimated_usd_micros integer not null default 0 check (estimated_usd_micros >= 0),
  created_at timestamptz not null default now()
);

create index if not exists studio_usage_ledger_user_created_idx
  on public.studio_usage_ledger (user_id, created_at desc);

alter table public.studio_usage_ledger enable row level security;
revoke all on public.studio_usage_ledger from anon;
grant select, insert on public.studio_usage_ledger to authenticated;

create policy studio_usage_ledger_owner_select on public.studio_usage_ledger
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy studio_usage_ledger_owner_insert on public.studio_usage_ledger
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- 3. On-Page AI SEO Audit History (content_hash prevents redundant Gemini calls)
create table if not exists public.studio_page_audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid references public.studio_sites(id) on delete cascade,
  page_url text not null,
  target_keyword text not null default '',
  content_hash text not null default '',
  overall_score integer not null default 0 check (overall_score >= 0 and overall_score <= 100),
  coverage_pct integer not null default 0 check (coverage_pct >= 0 and coverage_pct <= 100),
  deterministic_report jsonb not null default '{}'::jsonb,
  ai_patch jsonb,
  audited_at timestamptz not null default now()
);

create index if not exists studio_page_audits_user_url_idx
  on public.studio_page_audits (user_id, page_url, audited_at desc);

create index if not exists studio_page_audits_site_idx
  on public.studio_page_audits (site_id, audited_at desc);

alter table public.studio_page_audits enable row level security;
revoke all on public.studio_page_audits from anon;
grant select, insert, update, delete on public.studio_page_audits to authenticated;

create policy studio_page_audits_owner_all on public.studio_page_audits
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 4. Technical SEO & AI Crawlability Audit History
create table if not exists public.studio_technical_audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid references public.studio_sites(id) on delete cascade,
  scope text not null default 'page' check (scope in ('site', 'page')),
  inspected_url text not null,
  overall_score integer not null default 0 check (overall_score >= 0 and overall_score <= 100),
  report jsonb not null default '{}'::jsonb,
  ai_fixes jsonb,
  audited_at timestamptz not null default now()
);

create index if not exists studio_technical_audits_user_url_idx
  on public.studio_technical_audits (user_id, inspected_url, audited_at desc);

alter table public.studio_technical_audits enable row level security;
revoke all on public.studio_technical_audits from anon;
grant select, insert, update, delete on public.studio_technical_audits to authenticated;

create policy studio_technical_audits_owner_all on public.studio_technical_audits
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5. Off-Page Verified Backlinks & Monthly Link-Loss Tracker
create table if not exists public.studio_backlinks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid references public.studio_sites(id) on delete cascade,
  referring_url text not null,
  target_href text not null default '',
  anchor_text text not null default '',
  rel_type text not null default 'unknown',
  http_status integer not null default 0,
  is_live boolean not null default false,
  source text not null default 'manual',
  last_checked_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create unique index if not exists studio_backlinks_user_site_ref_uidx
  on public.studio_backlinks (user_id, site_id, referring_url);

alter table public.studio_backlinks enable row level security;
revoke all on public.studio_backlinks from anon;
grant select, insert, update, delete on public.studio_backlinks to authenticated;

create policy studio_backlinks_owner_all on public.studio_backlinks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 6. Off-Page Outreach & Guest-Posting CRM (50/page paginated)
create table if not exists public.studio_outreach_campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid references public.studio_sites(id) on delete cascade,
  prospect_domain text not null,
  prospect_url text not null default '',
  target_page_url text not null default '',
  pitch_type text not null default 'guest-post',
  status text not null default 'prospect' check (status in ('prospect', 'pitched', 'follow-up', 'won', 'verified', 'declined')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger studio_outreach_campaigns_updated_at_trg
  before update on public.studio_outreach_campaigns
  for each row
  execute function public.studio_set_updated_at();

create index if not exists studio_outreach_campaigns_user_site_idx
  on public.studio_outreach_campaigns (user_id, site_id, updated_at desc);

alter table public.studio_outreach_campaigns enable row level security;
revoke all on public.studio_outreach_campaigns from anon;
grant select, insert, update, delete on public.studio_outreach_campaigns to authenticated;

create policy studio_outreach_campaigns_owner_all on public.studio_outreach_campaigns
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 7. Atomic Zero-Trust Entitlement Consumption RPC (prevents parallel multi-tab race bypasses)
create or replace function public.consume_studio_entitlement(
  p_action text,
  p_limit integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.studio_user_entitlements%rowtype;
  v_current integer := 0;
begin
  if v_uid is null then
    return jsonb_build_object('allowed', false, 'reason', 'UNAUTHORIZED');
  end if;

  insert into public.studio_user_entitlements (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select * into v_row
  from public.studio_user_entitlements
  where user_id = v_uid
  for update;

  if p_action = 'article' then
    v_current := v_row.articles_used_period;
    if v_current >= p_limit then
      return jsonb_build_object('allowed', false, 'used', v_current, 'limit', p_limit, 'plan_tier', v_row.plan_tier);
    end if;
    update public.studio_user_entitlements
    set articles_used_period = articles_used_period + 1
    where user_id = v_uid;
    return jsonb_build_object('allowed', true, 'used', v_current + 1, 'limit', p_limit, 'plan_tier', v_row.plan_tier);
  elsif p_action = 'on_page_ai_patch' then
    v_current := v_row.ai_patches_used_period;
    if v_current >= p_limit then
      return jsonb_build_object('allowed', false, 'used', v_current, 'limit', p_limit, 'plan_tier', v_row.plan_tier);
    end if;
    update public.studio_user_entitlements
    set ai_patches_used_period = ai_patches_used_period + 1
    where user_id = v_uid;
    return jsonb_build_object('allowed', true, 'used', v_current + 1, 'limit', p_limit, 'plan_tier', v_row.plan_tier);
  elsif p_action = 'technical_ai_fix' then
    v_current := v_row.technical_fixes_used_period;
    if v_current >= p_limit then
      return jsonb_build_object('allowed', false, 'used', v_current, 'limit', p_limit, 'plan_tier', v_row.plan_tier);
    end if;
    update public.studio_user_entitlements
    set technical_fixes_used_period = technical_fixes_used_period + 1
    where user_id = v_uid;
    return jsonb_build_object('allowed', true, 'used', v_current + 1, 'limit', p_limit, 'plan_tier', v_row.plan_tier);
  elsif p_action = 'offpage_ai_pack' then
    v_current := v_row.offpage_packs_used_period;
    if v_current >= p_limit then
      return jsonb_build_object('allowed', false, 'used', v_current, 'limit', p_limit, 'plan_tier', v_row.plan_tier);
    end if;
    update public.studio_user_entitlements
    set offpage_packs_used_period = offpage_packs_used_period + 1
    where user_id = v_uid;
    return jsonb_build_object('allowed', true, 'used', v_current + 1, 'limit', p_limit, 'plan_tier', v_row.plan_tier);
  end if;

  return jsonb_build_object('allowed', false, 'reason', 'INVALID_ACTION');
end;
$$;
