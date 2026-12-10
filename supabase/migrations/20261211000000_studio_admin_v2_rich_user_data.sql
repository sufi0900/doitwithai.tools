begin;

-- ============================================================================
-- 1. Live Overview Snapshot v5: adds 30-day PKT daily signup/sign-in series
--    and global Studio adoption totals (Websites vs. Brand Profiles, Articles,
--    Social Drafts, Keywords, Builder Projects).
-- ============================================================================
create or replace function studio_admin_private.live_snapshot_v5()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  snapshot jsonb := studio_admin_private.live_snapshot_v4();
  as_of timestamptz := (snapshot ->> 'asOf')::timestamptz;
  local_today date := (as_of at time zone 'Asia/Karachi')::date;
  start_day date := local_today - 29;
  window_start timestamptz := (start_day::timestamp at time zone 'Asia/Karachi');
  daily_series jsonb;
  studio_totals jsonb;
begin
  with days as (
    select generate_series(start_day, local_today, interval '1 day')::date as day
  ), signup_counts as (
    select (u.created_at at time zone 'Asia/Karachi')::date as day, count(*) as total
    from auth.users u
    where u.deleted_at is null
      and u.is_anonymous is not true
      and u.created_at >= window_start
      and u.created_at <= as_of
    group by 1
  ), signin_counts as (
    select (u.last_sign_in_at at time zone 'Asia/Karachi')::date as day, count(*) as total
    from auth.users u
    where u.deleted_at is null
      and u.is_anonymous is not true
      and u.last_sign_in_at >= window_start
      and u.last_sign_in_at <= as_of
    group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'date', to_char(d.day, 'YYYY-MM-DD'),
    'signups', coalesce(su.total, 0),
    'signIns', coalesce(si.total, 0)
  ) order by d.day asc), '[]'::jsonb)
  into daily_series
  from days d
  left join signup_counts su on su.day = d.day
  left join signin_counts si on si.day = d.day;

  select jsonb_build_object(
    'websites', (
      select count(*) from public.studio_sites s
      join auth.users u on u.id = s.user_id
      where u.deleted_at is null and u.is_anonymous is not true
        and coalesce(s.audit_snapshot->>'workspaceType', '') <> 'brand_profile'
        and s.url not like 'profile://%'
    ),
    'brandProfiles', (
      select count(*) from public.studio_sites s
      join auth.users u on u.id = s.user_id
      where u.deleted_at is null and u.is_anonymous is not true
        and (coalesce(s.audit_snapshot->>'workspaceType', '') = 'brand_profile' or s.url like 'profile://%')
    ),
    'articles', (
      select count(*) from public.writer_cloud_projects w
      join auth.users u on u.id = w.user_id
      where u.deleted_at is null and u.is_anonymous is not true
        and nullif(btrim(coalesce(w.payload->>'trashedAt', '')), '') is null
    ),
    'trashedArticles', (
      select count(*) from public.writer_cloud_projects w
      join auth.users u on u.id = w.user_id
      where u.deleted_at is null and u.is_anonymous is not true
        and nullif(btrim(coalesce(w.payload->>'trashedAt', '')), '') is not null
    ),
    'socialDrafts', (
      select count(*) from public.studio_private_documents d
      join auth.users u on u.id = d.user_id
      where u.deleted_at is null and u.is_anonymous is not true
        and d.kind = 'social_draft'
    ),
    'keywords', (
      select count(*) from public.studio_keywords k
      join auth.users u on u.id = k.user_id
      where u.deleted_at is null and u.is_anonymous is not true
    ),
    'builderProjects', (
      select count(*) from public.website_projects p
      join auth.users u on u.id = p.owner_id
      where u.deleted_at is null and u.is_anonymous is not true
        and p.variant_of_project_id is null
    )
  ) into studio_totals;

  return snapshot || jsonb_build_object(
    'dailySeries', daily_series,
    'studioTotals', studio_totals
  );
end;
$$;
revoke execute on function studio_admin_private.live_snapshot_v5() from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.live_snapshot_v5() to anon;

create or replace function public.studio_admin_live_snapshot_v5()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select studio_admin_private.live_snapshot_v5(); $$;
revoke execute on function public.studio_admin_live_snapshot_v5() from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_live_snapshot_v5() to anon;

-- ============================================================================
-- 2. Account Directory v2: server-side search, sorting, and per-user summary
--    counts (plan, websites, brand profiles, articles, social posts, LLM calls)
-- ============================================================================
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
        select case e.plan_tier
          when 'pro_creator' then 'Pro Creator'
          when 'pro_plus' then 'Pro Plus'
          when 'agency' then 'Pro Plus'
          else 'Free'
        end
        from public.studio_user_entitlements e
        where e.user_id = f.id and (e.period_end is null or e.period_end > as_of)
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
revoke execute on function studio_admin_private.account_directory_v2(integer, text, text) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.account_directory_v2(integer, text, text) to anon;

create or replace function public.studio_admin_account_directory_v2(
  p_page integer,
  p_search text default null,
  p_sort text default 'last_signed_in'
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select studio_admin_private.account_directory_v2(p_page, p_search, p_sort); $$;
revoke execute on function public.studio_admin_account_directory_v2(integer, text, text) from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_account_directory_v2(integer, text, text) to anon;

-- ============================================================================
-- 3. Account Workspaces v2: separates Connected Websites vs. Custom Brand
--    Profiles (with niche & social handles), surfaces individual Social Media
--    Post titles/hooks/platforms, enriches Articles with status/wordCount/
--    keyword/workspace/trash, and restores Plan & Builder Credits.
-- ============================================================================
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

  -- Enriched articles (status, wordCount, keyword, workspace, trashed flag)
  with raw_articles as (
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
        when coalesce((w.payload#>>'{scorecard,totalWordCount}')::integer, 0) >= 300 then 'written'
        when coalesce((w.payload#>>'{scorecard,totalWordCount}')::integer, 0) > 0 then 'in-progress'
        else 'brief'
      end as status,
      greatest(0, coalesce(
        case when (w.payload#>>'{scorecard,totalWordCount}') ~ '^[0-9]+$'
          then (w.payload#>>'{scorecard,totalWordCount}')::integer end,
        0
      )) as word_count,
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
    from public.writer_cloud_projects w
    left join public.studio_sites s
      on s.user_id = p_user_id
      and s.id::text = (w.payload#>>'{writerWorkspace,studioWebsite,id}')
    where w.user_id = p_user_id
      and (p_site_id is null or w.payload#>>'{writerWorkspace,studioWebsite,id}' = p_site_id::text)
    order by w.saved_at desc, w.project_id
    offset offset_rows limit 25
  )
  select coalesce(jsonb_agg(jsonb_build_object(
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
