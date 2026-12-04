-- Phase C6: Composable Website Builder AI Credit Ledger & Atomic Debit RPC
-- Safe idempotent migration for Supabase Postgres.

create table if not exists public.composable_ai_credit_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  project_id text not null,
  plan_tier text not null check (plan_tier in ('free', 'pro_creator', 'pro_plus')),
  action_type text not null check (
    action_type in (
      'manual_visual_edit',
      'deterministic_shortcut',
      'agent_section_edit',
      'agent_multi_tool_batch',
      'prompt_to_site_generate'
    )
  ),
  credits_delta integer not null,
  balance_after integer not null default 0,
  model_used text not null default 'unknown',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_composable_ai_credits_user_created
  on public.composable_ai_credit_ledger (user_id, created_at desc);

create index if not exists idx_composable_ai_credits_project_created
  on public.composable_ai_credit_ledger (project_id, created_at desc);

alter table public.composable_ai_credit_ledger enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'composable_ai_credit_ledger'
      and policyname = 'Users can view own composable AI credit ledger'
  ) then
    create policy "Users can view own composable AI credit ledger"
      on public.composable_ai_credit_ledger
      for select
      to authenticated
      using ((select auth.uid()) = user_id);
  end if;
end
$$;

-- Atomic monthly credit debit helper (invoked by server-side service role only).
create or replace function public.debit_composable_ai_credits(
  p_user_id uuid,
  p_project_id text,
  p_plan_tier text,
  p_action_type text,
  p_credits_cost integer,
  p_monthly_limit integer,
  p_model_used text default 'unknown',
  p_metadata jsonb default '{}'::jsonb
)
returns table (
  allowed boolean,
  credits_used_month integer,
  remaining_after integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_month_start timestamptz := pg_catalog.date_trunc('month', pg_catalog.now());
  v_used integer := 0;
  v_remaining integer := 0;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_user_id::text || ':composable_credits'));

  select coalesce(pg_catalog.sum(pg_catalog.abs(credits_delta)), 0)::integer
    into v_used
  from public.composable_ai_credit_ledger
  where user_id = p_user_id
    and created_at >= v_month_start
    and credits_delta < 0;

  if (v_used + greatest(p_credits_cost, 0)) > greatest(p_monthly_limit, 0) then
    return query select false, v_used, greatest(0, p_monthly_limit - v_used);
    return;
  end if;

  v_remaining := greatest(0, p_monthly_limit - (v_used + greatest(p_credits_cost, 0)));

  insert into public.composable_ai_credit_ledger (
    user_id,
    project_id,
    plan_tier,
    action_type,
    credits_delta,
    balance_after,
    model_used,
    metadata
  )
  values (
    p_user_id,
    p_project_id,
    p_plan_tier,
    p_action_type,
    -greatest(p_credits_cost, 0),
    v_remaining,
    p_model_used,
    coalesce(p_metadata, '{}'::jsonb)
  );

  return query select true, (v_used + greatest(p_credits_cost, 0)), v_remaining;
end;
$$;

revoke all on function public.debit_composable_ai_credits(uuid, text, text, text, integer, integer, text, jsonb) from public, anon, authenticated;
grant execute on function public.debit_composable_ai_credits(uuid, text, text, text, integer, integer, text, jsonb) to service_role;
