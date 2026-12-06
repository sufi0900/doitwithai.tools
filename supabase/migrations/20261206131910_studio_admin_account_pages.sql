begin;

create or replace function studio_admin_private.account_page_v1(p_user_id uuid, p_site_id uuid, p_page integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  base jsonb := studio_admin_private.account_activity_details_v1(p_user_id);
  offset_rows integer;
  profile jsonb;
  result jsonb;
begin
  if base is null then return null; end if;
  if p_page is null or p_page not between 1 and 1000000 then
    raise invalid_parameter_value using message = 'Invalid account activity page';
  end if;
  offset_rows := (p_page - 1) * 25;

  select jsonb_build_object('name',left(coalesce(
    case when jsonb_typeof(u.raw_user_meta_data->'full_name')='string' then nullif(btrim(u.raw_user_meta_data->>'full_name'),'') end,
    case when jsonb_typeof(u.raw_user_meta_data->'name')='string' then nullif(btrim(u.raw_user_meta_data->>'name'),'') end
  ),160),'email',u.email) into profile from auth.users u where u.id=p_user_id;

  if p_site_id is not null then
    with site as (
      select id,left(name,120) as name,substring(url from '^https?://([a-zA-Z0-9.-]+)([/?#]|$)') as domain
      from public.studio_sites where id=p_site_id and user_id=p_user_id
    ), articles as (
      select left(case when jsonb_typeof(payload::jsonb->'projectTitle')='string'
          then nullif(btrim(payload->>'projectTitle'),'') end,160) as title, saved_at,project_id
      from public.writer_cloud_projects
      where user_id=p_user_id and payload#>>'{writerWorkspace,studioWebsite,id}'=p_site_id::text
    ), keywords as (
      select left(keyword,160) as keyword,created_at,id from public.studio_keywords where user_id=p_user_id and site_id=p_site_id
    )
    select jsonb_build_object('profile',profile,'asOf',base->'asOf','website',jsonb_build_object(
      'id',s.id,'name',s.name,'domain',s.domain,
      'urls',(select count(*) from public.studio_sitemap_urls where user_id=p_user_id and site_id=s.id),
      'articles',(select count(*) from articles),'keywords',(select count(*) from keywords),
      'onPageAudits',(select count(*) from public.studio_page_audits where user_id=p_user_id and site_id=s.id),
      'technicalAudits',(select count(*) from public.studio_technical_audits where user_id=p_user_id and site_id=s.id),
      'backlinks',(select count(*) from public.studio_backlinks where user_id=p_user_id and site_id=s.id),
      'outreach',(select count(*) from public.studio_outreach_campaigns where user_id=p_user_id and site_id=s.id),
      'modelEntries',(select count(*) from public.studio_usage_ledger where user_id=p_user_id and site_id=s.id)
    ),'articles',coalesce((select jsonb_agg(jsonb_build_object('title',a.title,'at',a.saved_at) order by a.saved_at desc,a.project_id)
      from (select * from articles order by saved_at desc,project_id offset offset_rows limit 25) a),'[]'::jsonb),
      'keywords',coalesce((select jsonb_agg(jsonb_build_object('keyword',k.keyword,'at',k.created_at) order by k.created_at desc,k.id)
      from (select * from keywords order by created_at desc,id offset offset_rows limit 25) k),'[]'::jsonb))
      into result from site s;
    return result;
  end if;

  with sites as (
    select s.id,left(s.name,120) as name,substring(s.url from '^https?://([a-zA-Z0-9.-]+)([/?#]|$)') as domain,s.created_at
    from public.studio_sites s where s.user_id=p_user_id order by s.created_at desc,s.id offset offset_rows limit 25
  ), projects as (
    select p.id,left(p.name,120) as name,p.created_at,p.updated_at,
      exists(select 1 from public.website_publications u where u.project_id=p.id and u.owner_id=p_user_id and u.superseded_at is null) as published
    from public.website_projects p where p.owner_id=p_user_id and p.variant_of_project_id is null
    order by p.updated_at desc,p.id offset offset_rows limit 25
  ), recent as (
    select 'Writer cloud save' as category,saved_at as happened_at from public.writer_cloud_projects where user_id=p_user_id
    union all select 'Keyword saved',created_at from public.studio_keywords where user_id=p_user_id
    union all select 'Site connected',created_at from public.studio_sites where user_id=p_user_id
    union all select 'On-page audit',audited_at from public.studio_page_audits where user_id=p_user_id
    union all select 'Technical audit',audited_at from public.studio_technical_audits where user_id=p_user_id
    union all select 'Backlink saved',created_at from public.studio_backlinks where user_id=p_user_id
    union all select 'Outreach record updated',updated_at from public.studio_outreach_campaigns where user_id=p_user_id
    union all select 'Builder site updated',updated_at from public.website_projects where owner_id=p_user_id and variant_of_project_id is null
    union all select 'Website agent event',created_at from public.website_agent_events where owner_id=p_user_id
    union all select 'LLM ledger entry',created_at from public.studio_usage_ledger where user_id=p_user_id
  )
  select (base - array['plan','builderCredits','sites']) || jsonb_build_object('profile',profile,
    'websites',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'domain',s.domain,
      'urls',(select count(*) from public.studio_sitemap_urls u where u.site_id=s.id and u.user_id=p_user_id),
      'articles',(select count(*) from public.writer_cloud_projects w where w.user_id=p_user_id and w.payload#>>'{writerWorkspace,studioWebsite,id}'=s.id::text),
      'keywords',(select count(*) from public.studio_keywords k where k.site_id=s.id and k.user_id=p_user_id)
    ) order by s.created_at desc,s.id) from sites s),'[]'::jsonb),
    'modelEntries',(select count(*) from public.studio_usage_ledger where user_id=p_user_id),
    'builderTotal',(select count(*) from public.website_projects where owner_id=p_user_id and variant_of_project_id is null),
    'builderSites',coalesce((select jsonb_agg(jsonb_build_object('name',p.name,'published',p.published,'updatedAt',p.updated_at)
      order by p.updated_at desc,p.id) from projects p),'[]'::jsonb),
    'recent',coalesce((select jsonb_agg(jsonb_build_object('category',r.category,'at',r.happened_at) order by r.happened_at desc,r.category)
      from (select * from recent where happened_at is not null order by happened_at desc,category limit 20) r),'[]'::jsonb)
  ) into result;
  return result;
end;
$$;
revoke execute on function studio_admin_private.account_page_v1(uuid,uuid,integer) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.account_page_v1(uuid,uuid,integer) to anon;

create or replace function public.studio_admin_account_page_v1(p_user_id uuid,p_site_id uuid,p_page integer)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select studio_admin_private.account_page_v1(p_user_id,p_site_id,p_page); $$;
revoke execute on function public.studio_admin_account_page_v1(uuid,uuid,integer) from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_account_page_v1(uuid,uuid,integer) to anon;

commit;
