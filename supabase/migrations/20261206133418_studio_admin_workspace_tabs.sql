begin;

-- Compatible with the existing Studio private-document sync client.
create table if not exists public.studio_private_documents (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('builder_site','builder_index','composable_site','social_draft')),
  document_id text not null check (char_length(document_id) between 1 and 350),
  payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=4000000),
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, document_id)
);
alter table public.studio_private_documents enable row level security;
revoke all on public.studio_private_documents from public, anon, authenticated;
grant select, insert, update, delete on public.studio_private_documents to authenticated;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='studio_private_documents'
    and policyname='studio_private_documents_owner') then
    create policy studio_private_documents_owner on public.studio_private_documents for all to authenticated
      using (user_id=(select auth.uid()) and (select auth.jwt()->>'is_anonymous') is distinct from 'true')
      with check (user_id=(select auth.uid()) and (select auth.jwt()->>'is_anonymous') is distinct from 'true');
  end if;
end;
$$;

create or replace function studio_admin_private.account_workspaces_v1(p_user_id uuid,p_site_id uuid,p_page integer)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  base jsonb := studio_admin_private.account_page_v1(p_user_id,p_site_id,p_page);
  result jsonb;
begin
  if base is null then return null; end if;
  with platforms(platform, workspace_key, pack_keys) as (values
    ('LinkedIn','LinkedIn',array['linkedinLongFormPost','linkedinCarouselOutline']),
    ('Facebook','Facebook',array[]::text[]),
    ('Instagram','Instagram',array[]::text[]),
    ('X','X',array['twitterThreadPosts']),
    ('Threads','Threads',array[]::text[]),
    ('Pinterest','Pinterest',array[]::text[]),
    ('Reddit','Reddit',array['redditValuePost']),
    ('Quora','Quora',array['quoraAuthorityAnswer']),
    ('YouTube','YouTube',array[]::text[]),
    ('TikTok','TikTok',array[]::text[]),
    ('Email','Email',array['emailNewsletterDigest'])
  ), draft_counts as (
    select d.payload#>>'{record,platform}' as platform,count(*) as total,max(d.updated_at) as updated_at
    from public.studio_private_documents d
    where d.user_id=p_user_id and d.kind='social_draft'
      and (p_site_id is null or d.payload->>'key'='studio:'||p_site_id::text||':social:structured')
    group by 1
  ), writer_projects as (
    select w.payload,w.saved_at from public.writer_cloud_projects w where w.user_id=p_user_id
      and (p_site_id is null or w.payload#>>'{writerWorkspace,studioWebsite,id}'=p_site_id::text)
  ), writer_counts as (
    select p.platform,count(*) as total,max(w.saved_at) as updated_at
    from platforms p cross join writer_projects w
    where exists (
      select 1 from unnest(p.pack_keys) as k(name)
      cross join lateral (select w.payload->'distributionPack'->k.name as value) a
      where (jsonb_typeof(a.value)='string' and nullif(btrim(a.value#>>'{}'),'') is not null)
         or (jsonb_typeof(a.value)='array' and a.value <> '[]'::jsonb)
    ) or exists (
      select 1 from unnest(array['caption','headline','body']) as k(name)
      cross join lateral (select w.payload#>'{writerWorkspace,social}'->p.workspace_key->k.name as value) a
      where jsonb_typeof(a.value)='string' and nullif(btrim(a.value#>>'{}'),'') is not null
    )
    group by p.platform
  ), news as (
    select left(p.title,160) as title,left(p.status,40) as status,p.updated_at,p.id
    from public.builder_site_posts p where p.user_id=p_user_id
      and (p_site_id is null or p.site_id::text=p_site_id::text)
      and lower(btrim(coalesce(p.category,'')))='news'
    order by p.updated_at desc,p.id limit 20
  ), seo as (
    select 'on-page' as kind,audited_at as at,overall_score as score from public.studio_page_audits
      where user_id=p_user_id and (p_site_id is null or site_id=p_site_id)
    union all select 'technical',audited_at,overall_score from public.studio_technical_audits
      where user_id=p_user_id and (p_site_id is null or site_id=p_site_id)
    union all select 'off-page',coalesce(last_checked_at,created_at),null from public.studio_backlinks
      where user_id=p_user_id and (p_site_id is null or site_id=p_site_id)
    union all select 'outreach',updated_at,null from public.studio_outreach_campaigns
      where user_id=p_user_id and (p_site_id is null or site_id=p_site_id)
  ), ranked_seo as (
    select kind, at, score, row_number() over(partition by kind order by at desc) as position
    from seo where at is not null
  )
  select base || jsonb_build_object(
    'channels',(select jsonb_agg(jsonb_build_object('platform',p.platform,'studioDrafts',coalesce(d.total,0),
      'writerCopies',coalesce(w.total,0),'lastSavedAt',greatest(d.updated_at,w.updated_at)) order by p.platform)
      from platforms p left join draft_counts d using(platform) left join writer_counts w using(platform)),
    'news',coalesce((select jsonb_agg(jsonb_build_object('title',title,'status',status,'at',updated_at)
      order by updated_at desc,id) from news),'[]'::jsonb),
    'seo',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'at',at,'score',score) order by at desc,kind)
      from ranked_seo where position<=20),'[]'::jsonb)
  ) into result;
  return result;
end;
$$;
revoke execute on function studio_admin_private.account_workspaces_v1(uuid,uuid,integer) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.account_workspaces_v1(uuid,uuid,integer) to anon;

create or replace function public.studio_admin_account_workspaces_v1(p_user_id uuid,p_site_id uuid,p_page integer)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select studio_admin_private.account_workspaces_v1(p_user_id,p_site_id,p_page); $$;
revoke execute on function public.studio_admin_account_workspaces_v1(uuid,uuid,integer) from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_account_workspaces_v1(uuid,uuid,integer) to anon;

commit;
