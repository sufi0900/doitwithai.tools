-- Compute real article word_count from writer_cloud_projects.payload->'sections'
-- (bodyMarkdown + subHeadings[*].bodyMarkdown) with fallback to run.wordCount
-- and scorecard.totalWordCount, AND include project_id as 'id' so Studio Admin
-- matches per-article Cloudflare Analytics Engine telemetry (resource_id = proj-...).
begin;

create or replace function studio_admin_private.account_workspaces_v2(
  p_user_id uuid,
  p_site_id uuid,
  p_page integer
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  base jsonb := studio_admin_private.account_workspaces_v1(p_user_id, p_site_id, p_page);
  details jsonb := studio_admin_private.account_activity_details_v1(p_user_id);
  offset_rows integer;
  workspace_summary jsonb;
  enriched_websites jsonb;
  enriched_site jsonb;
  enriched_articles jsonb;
  social_posts jsonb;
begin
  if base is null or details is null then return null; end if;
  offset_rows := (p_page - 1) * 25;

  -- Workspace summary counts for the account
  select jsonb_build_object(
    'websites', (
      select count(*) from public.studio_sites s
      where s.user_id = p_user_id
        and coalesce(s.audit_snapshot->>'workspaceType', '') <> 'brand_profile'
        and s.url not like 'profile://%'
    ),
    'brandProfiles', (
      select count(*) from public.studio_sites s
      where s.user_id = p_user_id
        and (coalesce(s.audit_snapshot->>'workspaceType', '') = 'brand_profile' or s.url like 'profile://%')
    ),
    'articles', (
      select count(*) from public.writer_cloud_projects w
      where w.user_id = p_user_id
        and (p_site_id is null or w.payload#>>'{writerWorkspace,studioWebsite,id}' = p_site_id::text)
        and nullif(btrim(coalesce(w.payload->>'trashedAt', '')), '') is null
    ),
    'trashedArticles', (
      select count(*) from public.writer_cloud_projects w
      where w.user_id = p_user_id
        and (p_site_id is null or w.payload#>>'{writerWorkspace,studioWebsite,id}' = p_site_id::text)
        and nullif(btrim(coalesce(w.payload->>'trashedAt', '')), '') is not null
    ),
    'socialPosts', (
      select count(*) from public.studio_private_documents d
      where d.user_id = p_user_id and d.kind = 'social_draft'
        and (p_site_id is null or d.payload->>'key' = 'studio:' || p_site_id::text || ':social:structured')
    )
  ) into workspace_summary;

  -- Enriched articles (id, status, real wordCount from sections, keyword, workspace)
  with page_articles as (
    select w.project_id, w.saved_at, w.payload
    from public.writer_cloud_projects w
    where w.user_id = p_user_id
      and (p_site_id is null or w.payload#>>'{writerWorkspace,studioWebsite,id}' = p_site_id::text)
    order by w.saved_at desc, w.project_id
    offset offset_rows limit 25
  ), computed_articles as (
    select
      w.project_id,
      w.saved_at,
      w.payload,
      greatest(
        0,
        coalesce(wc.section_words, 0),
        coalesce(
          case when (w.payload#>>'{writerWorkspace,run,wordCount}') ~ '^[0-9]+$'
            then (w.payload#>>'{writerWorkspace,run,wordCount}')::integer end,
          0
        ),
        coalesce(
          case when (w.payload#>>'{scorecard,totalWordCount}') ~ '^[0-9]+$'
            then (w.payload#>>'{scorecard,totalWordCount}')::integer end,
          0
        )
      ) as word_count
    from page_articles w
    left join lateral (
      select coalesce(sum(
        case
          when btrim(coalesce(sec->>'bodyMarkdown', '')) = '' then 0
          else coalesce(array_length(regexp_split_to_array(btrim(sec->>'bodyMarkdown'), '\s+'), 1), 0)
        end
        + coalesce((
          select sum(
            case
              when btrim(coalesce(sub->>'bodyMarkdown', '')) = '' then 0
              else coalesce(array_length(regexp_split_to_array(btrim(sub->>'bodyMarkdown'), '\s+'), 1), 0)
            end
          )
          from jsonb_array_elements(
            case when jsonb_typeof(sec->'subHeadings') = 'array'
              then sec->'subHeadings' else '[]'::jsonb end
          ) as sub
        ), 0)
      ), 0)::integer as section_words
      from jsonb_array_elements(
        case when jsonb_typeof(w.payload->'sections') = 'array'
          then w.payload->'sections' else '[]'::jsonb end
      ) as sec
    ) wc on true
  ), raw_articles as (
    select
      w.project_id,
      w.saved_at,
      left(nullif(btrim(coalesce(w.payload->>'projectTitle', '')), ''), 180) as title,
      left(nullif(btrim(coalesce(
        w.payload->>'targetKeyword',
        w.payload#>>'{seoBlueprint,primaryKeyword}',
        w.payload#>>'{brief,targetKeyword}',
        ''
      )), ''), 140) as keyword,
      case
        when nullif(btrim(coalesce(w.payload->>'trashedAt', '')), '') is not null then 'trashed'
        when nullif(btrim(coalesce(w.payload#>>'{writerWorkspace,scheduledForIso}', w.payload->>'scheduledForIso', '')), '') is not null
          and coalesce(w.payload#>>'{writerWorkspace,run,status}', '') <> 'done' then 'scheduled'
        when coalesce(w.payload#>>'{writerWorkspace,run,status}', '') = 'done' then 'written'
        when coalesce(w.payload#>>'{writerWorkspace,run,status}', '') in ('planning', 'drafting', 'paused', 'failed') then 'in-progress'
        when w.word_count >= 300 then 'written'
        when w.word_count > 0 then 'in-progress'
        else 'brief'
      end as status,
      w.word_count,
      left(nullif(btrim(coalesce(
        w.payload#>>'{writerWorkspace,studioWebsite,name}',
        s.name,
        ''
      )), ''), 120) as workspace_name,
      case
        when coalesce(s.audit_snapshot->>'workspaceType', '') = 'brand_profile'
          or coalesce(s.url, '') like 'profile://%'
          or coalesce(w.payload#>>'{writerWorkspace,studioWebsite,workspaceType}', '') = 'brand_profile'
          then 'brand_profile'
        else 'website'
      end as workspace_type
    from computed_articles w
    left join public.studio_sites s
      on s.user_id = p_user_id
      and s.id::text = (w.payload#>>'{writerWorkspace,studioWebsite,id}')
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.project_id,
    'title', a.title,
    'keyword', a.keyword,
    'status', a.status,
    'wordCount', a.word_count,
    'workspaceName', a.workspace_name,
    'workspaceType', a.workspace_type,
    'at', a.saved_at
  ) order by a.saved_at desc, a.project_id), '[]'::jsonb)
  into enriched_articles
  from raw_articles a;

  -- Individual Social Media Posts (titles/hooks from synced studio_private_documents + Writer distribution packs)
  with synced_social as (
    select
      coalesce(nullif(btrim(d.payload#>>'{record,platform}'), ''), 'Social') as platform,
      left(coalesce(
        nullif(btrim(d.payload#>>'{record,payload,variations,0,hook}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,variations,0,pinTitle}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,variations,0,postTitle}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,variations,0,targetQuestion}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,threadPosts,0}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,standalonePosts,0,hook}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,titles,0}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,videoTitle}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,title}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,subjectLines,0}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,subjectLine}'), ''),
        nullif(btrim(d.payload#>>'{record,payload,headline}'), ''),
        'Synced ' || coalesce(nullif(btrim(d.payload#>>'{record,platform}'), ''), 'Social') || ' draft'
      ), 180) as title,
      'studio_draft' as origin,
      coalesce(nullif(btrim(d.payload#>>'{record,source}'), ''), 'ai') as source,
      left(nullif(btrim(coalesce(s.name, '')), ''), 120) as workspace_name,
      d.updated_at as at
    from public.studio_private_documents d
    left join public.studio_sites s
      on s.user_id = p_user_id
      and d.payload->>'key' = 'studio:' || s.id::text || ':social:structured'
    where d.user_id = p_user_id
      and d.kind = 'social_draft'
      and (p_site_id is null or d.payload->>'key' = 'studio:' || p_site_id::text || ':social:structured')
  ), writer_social as (
    select
      p.platform,
      left(coalesce(
        nullif(btrim(w.payload#>'{writerWorkspace,social}'->p.platform->>'headline'), ''),
        nullif(btrim(w.payload#>'{writerWorkspace,social}'->p.platform->>'caption'), ''),
        nullif(btrim(w.payload->>'projectTitle'), ''),
        'Writer ' || p.platform || ' copy'
      ), 180) as title,
      'writer_pack' as origin,
      'ai' as source,
      left(nullif(btrim(coalesce(w.payload#>>'{writerWorkspace,studioWebsite,name}', '')), ''), 120) as workspace_name,
      w.saved_at as at
    from public.writer_cloud_projects w
    cross join (values
      ('LinkedIn', array['linkedinLongFormPost','linkedinCarouselOutline']),
      ('Facebook', array[]::text[]),
      ('Instagram', array[]::text[]),
      ('X', array['twitterThreadPosts']),
      ('Threads', array[]::text[]),
      ('Pinterest', array[]::text[]),
      ('Reddit', array['redditValuePost']),
      ('Quora', array['quoraAuthorityAnswer']),
      ('YouTube', array[]::text[]),
      ('TikTok', array[]::text[]),
      ('Email', array['emailNewsletterDigest'])
    ) as p(platform, pack_keys)
    where w.user_id = p_user_id
      and (p_site_id is null or w.payload#>>'{writerWorkspace,studioWebsite,id}' = p_site_id::text)
      and (
        exists (
          select 1 from unnest(p.pack_keys) as k(name)
          cross join lateral (select w.payload->'distributionPack'->k.name as val) a
          where (jsonb_typeof(a.val) = 'string' and nullif(btrim(a.val#>>'{}'), '') is not null)
             or (jsonb_typeof(a.val) = 'array' and a.val <> '[]'::jsonb)
        )
        or exists (
          select 1 from unnest(array['caption', 'headline', 'body']) as k(name)
          cross join lateral (select w.payload#>'{writerWorkspace,social}'->p.platform->k.name as val) a
          where jsonb_typeof(a.val) = 'string' and nullif(btrim(a.val#>>'{}'), '') is not null
        )
      )
  ), combined_social as (
    select * from synced_social
    union all
    select * from writer_social
    order by at desc, platform asc
    limit 50
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'platform', c.platform,
    'title', c.title,
    'origin', c.origin,
    'source', c.source,
    'workspaceName', c.workspace_name,
    'at', c.at
  ) order by c.at desc, c.platform asc), '[]'::jsonb)
  into social_posts
  from combined_social c;

  if p_site_id is not null then
    select (base -> 'website') || jsonb_build_object(
      'workspaceType', case
        when coalesce(s.audit_snapshot->>'workspaceType', '') = 'brand_profile' or s.url like 'profile://%'
          then 'brand_profile' else 'website' end,
      'niche', left(nullif(btrim(coalesce(s.niche, '')), ''), 120),
      'socialProfiles', coalesce((
        select jsonb_agg(jsonb_build_object(
          'platform', left(coalesce(sp->>'platform', 'Social'), 40),
          'handle', left(coalesce(sp->>'url', sp->>'handle', ''), 120)
        ))
        from jsonb_array_elements(
          case when jsonb_typeof(s.audit_snapshot->'socialProfiles') = 'array'
            then s.audit_snapshot->'socialProfiles' else '[]'::jsonb end
        ) with ordinality as t(sp, ord)
        where ord <= 6
      ), '[]'::jsonb)
    )
    into enriched_site
    from public.studio_sites s
    where s.id = p_site_id and s.user_id = p_user_id;

    return base || jsonb_build_object(
      'plan', details -> 'plan',
      'website', coalesce(enriched_site, base -> 'website'),
      'workspaceSummary', workspace_summary,
      'articles', enriched_articles,
      'socialPosts', social_posts
    );
  end if;

  -- Account-level enriched websites & brand profiles list
  with sites as (
    select
      s.id,
      left(s.name, 120) as name,
      substring(s.url from '^https?://([a-zA-Z0-9.-]+)([/?#]|$)') as domain,
      case
        when coalesce(s.audit_snapshot->>'workspaceType', '') = 'brand_profile' or s.url like 'profile://%'
          then 'brand_profile' else 'website' end as workspace_type,
      left(nullif(btrim(coalesce(s.niche, '')), ''), 120) as niche,
      coalesce((
        select jsonb_agg(jsonb_build_object(
          'platform', left(coalesce(sp->>'platform', 'Social'), 40),
          'handle', left(coalesce(sp->>'url', sp->>'handle', ''), 120)
        ))
        from jsonb_array_elements(
          case when jsonb_typeof(s.audit_snapshot->'socialProfiles') = 'array'
            then s.audit_snapshot->'socialProfiles' else '[]'::jsonb end
        ) with ordinality as t(sp, ord)
        where ord <= 6
      ), '[]'::jsonb) as social_profiles,
      s.created_at
    from public.studio_sites s
    where s.user_id = p_user_id
    order by s.created_at desc, s.id
    offset offset_rows limit 25
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'name', s.name,
    'domain', s.domain,
    'workspaceType', s.workspace_type,
    'niche', s.niche,
    'socialProfiles', s.social_profiles,
    'urls', (select count(*) from public.studio_sitemap_urls u where u.site_id = s.id and u.user_id = p_user_id),
    'articles', (select count(*) from public.writer_cloud_projects w where w.user_id = p_user_id and w.payload#>>'{writerWorkspace,studioWebsite,id}' = s.id::text and nullif(btrim(coalesce(w.payload->>'trashedAt', '')), '') is null),
    'keywords', (select count(*) from public.studio_keywords k where k.site_id = s.id and k.user_id = p_user_id)
  ) order by s.created_at desc, s.id), '[]'::jsonb)
  into enriched_websites
  from sites s;

  return base || jsonb_build_object(
    'plan', details -> 'plan',
    'builderCredits', details -> 'builderCredits',
    'workspaceSummary', workspace_summary,
    'websites', enriched_websites,
    'articles', enriched_articles,
    'socialPosts', social_posts
  );
end;
$$;
revoke execute on function studio_admin_private.account_workspaces_v2(uuid, uuid, integer) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.account_workspaces_v2(uuid, uuid, integer) to anon;

create or replace function public.studio_admin_account_workspaces_v2(
  p_user_id uuid,
  p_site_id uuid,
  p_page integer
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select studio_admin_private.account_workspaces_v2(p_user_id, p_site_id, p_page); $$;
revoke execute on function public.studio_admin_account_workspaces_v2(uuid, uuid, integer) from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_account_workspaces_v2(uuid, uuid, integer) to anon;

commit;
