-- Fix: public.studio_sites has column `url`, not `domain`.
-- Previously get_studio_quota_snapshot() threw ERROR 42703: column s.domain does not exist,
-- causing every user's quota snapshot to silently fall back to Free / 0 usage / [] social channels.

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
