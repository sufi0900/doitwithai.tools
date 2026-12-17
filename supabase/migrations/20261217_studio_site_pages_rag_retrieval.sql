-- Upgrade studio_site_pages for Wikipedia-scale OR-weighted RAG internal link retrieval
-- with per-page-type diversity windowing and low-inbound equity balancing.

create index if not exists studio_site_pages_eligible_user_site_idx
  on public.studio_site_pages (user_id, site_id, page_type)
  where eligibility_status = 'eligible' and page_type <> 'utility';

-- Helper: build a safe OR-weighted tsquery from free-text topic/heading input (up to 12 distinct tokens)
create or replace function public.build_studio_rag_tsquery(p_query text)
returns tsquery
language sql
immutable
set search_path = ''
as $$
  with tokens as (
    select distinct lower(m[1]) as tok
    from regexp_matches(coalesce(p_query, ''), '[[:alnum:]]{3,}', 'g') as m
    where lower(m[1]) not in (
      'the','and','for','with','that','this','from','your','into','about',
      'how','what','when','where','why','best','guide','complete','using',
      'use','make','build','create','free','online','article','page','website',
      'site','step','steps','blog','post','overview','process','official','help',
      '2023','2024','2025','2026','2027','2028'
    )
    limit 12
  )
  select case
    when exists (select 1 from tokens)
      then to_tsquery('simple', (select string_agg(tok || ':*', ' | ') from tokens))
    else null::tsquery
  end;
$$;

revoke all on function public.build_studio_rag_tsquery(text) from public;
grant execute on function public.build_studio_rag_tsquery(text) to authenticated, service_role;

-- 1. Authenticated (RLS-scoped) diverse RAG retrieval RPC
create or replace function public.search_studio_site_pages_rag(
  p_site_id text,
  p_query text,
  p_limit integer default 24
)
returns table (
  id uuid,
  canonical_url text,
  path text,
  page_type text,
  clean_title text,
  excerpt text,
  inbound_count integer,
  lastmod timestamptz,
  rank real
)
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (
    select public.build_studio_rag_tsquery(p_query) as tsq
  ),
  matched as (
    select
      p.id,
      p.canonical_url,
      p.path,
      p.page_type,
      p.clean_title,
      p.excerpt,
      p.inbound_count,
      p.lastmod,
      (
        case when q.tsq is not null then ts_rank_cd(p.search_vector, q.tsq, 32) else 0.05 end
        + case when p.page_type in ('blog_guide', 'pillar_hub') then 0.03 else 0.0 end
        + (0.015 / (1.0 + greatest(p.inbound_count, 0)))
      )::real as score
    from public.studio_site_pages p
    cross join q
    where p.user_id = auth.uid()
      and p.site_id = p_site_id
      and p.eligibility_status = 'eligible'
      and p.page_type <> 'utility'
      and (q.tsq is null or p.search_vector @@ q.tsq)
  ),
  diversified as (
    select
      m.*,
      row_number() over (partition by m.page_type order by m.score desc, m.lastmod desc nulls last) as type_rn
    from matched m
  )
  select
    d.id,
    d.canonical_url,
    d.path,
    d.page_type,
    d.clean_title,
    d.excerpt,
    d.inbound_count,
    d.lastmod,
    d.score as rank
  from diversified d
  order by
    case when d.type_rn <= 6 then 0 else 1 end asc,
    d.score desc,
    d.lastmod desc nulls last
  limit greatest(1, least(coalesce(p_limit, 24), 60));
$$;

revoke all on function public.search_studio_site_pages_rag(text, text, integer) from public;
grant execute on function public.search_studio_site_pages_rag(text, text, integer) to authenticated;

-- 2. Service-role RAG retrieval RPC for background Cloudflare Durable Object writer jobs
-- Explicitly scoped by (p_user_id, p_site_id); NEVER callable by anon or authenticated clients.
create or replace function public.search_studio_site_pages_rag_service(
  p_user_id uuid,
  p_site_id text,
  p_query text,
  p_limit integer default 24
)
returns table (
  id uuid,
  canonical_url text,
  path text,
  page_type text,
  clean_title text,
  excerpt text,
  inbound_count integer,
  lastmod timestamptz,
  rank real
)
language sql
stable
security definer
set search_path = ''
as $$
  with q as (
    select public.build_studio_rag_tsquery(p_query) as tsq
  ),
  matched as (
    select
      p.id,
      p.canonical_url,
      p.path,
      p.page_type,
      p.clean_title,
      p.excerpt,
      p.inbound_count,
      p.lastmod,
      (
        case when q.tsq is not null then ts_rank_cd(p.search_vector, q.tsq, 32) else 0.05 end
        + case when p.page_type in ('blog_guide', 'pillar_hub') then 0.03 else 0.0 end
        + (0.015 / (1.0 + greatest(p.inbound_count, 0)))
      )::real as score
    from public.studio_site_pages p
    cross join q
    where p.user_id = p_user_id
      and p.site_id = p_site_id
      and p.eligibility_status = 'eligible'
      and p.page_type <> 'utility'
      and (q.tsq is null or p.search_vector @@ q.tsq)
  ),
  diversified as (
    select
      m.*,
      row_number() over (partition by m.page_type order by m.score desc, m.lastmod desc nulls last) as type_rn
    from matched m
  )
  select
    d.id,
    d.canonical_url,
    d.path,
    d.page_type,
    d.clean_title,
    d.excerpt,
    d.inbound_count,
    d.lastmod,
    d.score as rank
  from diversified d
  order by
    case when d.type_rn <= 6 then 0 else 1 end asc,
    d.score desc,
    d.lastmod desc nulls last
  limit greatest(1, least(coalesce(p_limit, 24), 60));
$$;

revoke all on function public.search_studio_site_pages_rag_service(uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.search_studio_site_pages_rag_service(uuid, text, text, integer) to service_role;
