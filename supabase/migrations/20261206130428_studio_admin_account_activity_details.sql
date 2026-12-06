begin;

create or replace function studio_admin_private.account_activity_details_v1(p_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  request_key text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-studio-admin-directory-key';
  as_of timestamptz := statement_timestamp();
  day_start timestamptz := date_trunc('day', as_of at time zone 'Asia/Karachi') at time zone 'Asia/Karachi';
  plan text;
  result jsonb;
begin
  if auth.uid() is not null or request_key is null or request_key !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from studio_admin_private.account_directory_key as credential
     where credential.slot and credential.digest = sha256(convert_to(request_key, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Studio Admin directory access denied';
  end if;

  if not exists (select 1 from auth.users u where u.id=p_user_id and u.deleted_at is null
    and u.is_anonymous is not true and u.last_sign_in_at is not null) then
    return null;
  end if;

  select case e.plan_tier when 'pro_creator' then 'Pro Creator' when 'pro_plus' then 'Pro Plus'
    when 'agency' then 'Pro Plus' else 'Free' end into plan
  from public.studio_user_entitlements e where e.user_id=p_user_id and (e.period_end is null or e.period_end>as_of);

  with activity as (
    select 'writerCloudCopies' as category, saved_at as happened_at from public.writer_cloud_projects where user_id=p_user_id
    union all select 'keywords',created_at from public.studio_keywords where user_id=p_user_id
    union all select 'connectedSites',created_at from public.studio_sites where user_id=p_user_id
    union all select 'sitemapUrls',created_at from public.studio_sitemap_urls where user_id=p_user_id
    union all select 'onPageAudits',audited_at from public.studio_page_audits where user_id=p_user_id
    union all select 'technicalAudits',audited_at from public.studio_technical_audits where user_id=p_user_id
    union all select 'backlinks',created_at from public.studio_backlinks where user_id=p_user_id
    union all select 'outreach',created_at from public.studio_outreach_campaigns where user_id=p_user_id
    union all select 'websiteAgentEvents',created_at from public.website_agent_events where owner_id=p_user_id
  ), counts as (
    select category, count(*) as total, count(*) filter(where happened_at between day_start and as_of) as today
    from activity group by category
  ), models as (
    select coalesce(nullif(left(model,64),''),'unknown') as model,
      count(*) as calls,
      count(*) filter(where created_at between day_start and as_of) as today,
      count(*) filter(where estimated_usd_micros > 0) as withCostEstimate,
      coalesce(sum(estimated_usd_micros) filter(where estimated_usd_micros > 0),0) as costMicros,
      coalesce(sum(prompt_tokens::bigint + completion_tokens),0) as tokens
    from public.studio_usage_ledger where user_id=p_user_id
    group by 1 order by calls desc, 1 limit 15
  ), credits as (
    select case when plan_tier in ('pro_creator','pro_plus') then 'pro' else 'free' end as tier,
      sum(-credits_delta::bigint) as spent,
      coalesce(sum(-credits_delta::bigint) filter(where created_at between day_start and as_of),0) as today
    from public.composable_ai_credit_ledger where user_id=p_user_id and credits_delta<0 group by 1
  ), titles as (
    select left(nullif(btrim(payload->>'projectTitle'),''),160) as title,saved_at
    from public.writer_cloud_projects
    where user_id=p_user_id and jsonb_typeof(payload::jsonb->'projectTitle')='string'
    order by saved_at desc,project_id limit 10
  ), sites as (
    select s.id,left(s.name,120) as name,
      substring(s.url from '^https?://([a-zA-Z0-9.-]+)([/?#]|$)') as domain,s.created_at
    from public.studio_sites s where s.user_id=p_user_id
    order by s.created_at desc,s.id limit 10
  )
  select jsonb_build_object(
    'asOf',as_of,'plan',coalesce(plan,'Free'),
    'activity',coalesce((select jsonb_object_agg(category,jsonb_build_object('total',total,'today',today)) from counts),'{}'::jsonb),
    'models',coalesce((select jsonb_agg(jsonb_build_object('model',model,'calls',calls,'today',today,
      'withCostEstimate',withCostEstimate,'costMicros',costMicros,'tokens',tokens) order by calls desc,model) from models),'[]'::jsonb),
    'builderCredits',coalesce((select jsonb_object_agg(tier,jsonb_build_object('total',spent,'today',today)) from credits),'{}'::jsonb),
    'titles',coalesce((select jsonb_agg(jsonb_build_object('title',title,'savedAt',saved_at) order by saved_at desc,title) from titles where title is not null),'[]'::jsonb),
    'sites',coalesce((select jsonb_agg(jsonb_build_object('name',s.name,'domain',s.domain,'urlCount',
      (select count(*) from public.studio_sitemap_urls u where u.site_id=s.id and u.user_id=p_user_id)) order by s.created_at desc,s.id) from sites s),'[]'::jsonb)
  ) into result;
  return result;
end;
$$;
revoke execute on function studio_admin_private.account_activity_details_v1(uuid) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.account_activity_details_v1(uuid) to anon;

create or replace function public.studio_admin_account_activity_details_v1(p_user_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select studio_admin_private.account_activity_details_v1(p_user_id); $$;
revoke execute on function public.studio_admin_account_activity_details_v1(uuid) from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_account_activity_details_v1(uuid) to anon;

commit;
