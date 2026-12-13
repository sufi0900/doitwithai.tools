-- Phase 2: Scalable Multi-Tenant Site Page Inventory & GIN Full-Text Search
-- Supports 100 to 10,000+ pages per connected website with zero live publisher crawls
-- during article generation and strict auth.uid() Row-Level Security.

create table if not exists public.studio_site_pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id text not null,
  site_origin text not null,
  canonical_url text not null,
  path text not null,
  page_type text not null default 'blog_guide'
    check (page_type in (
      'homepage',
      'pillar_hub',
      'blog_guide',
      'tool_app',
      'service_product',
      'news_update',
      'category_index',
      'utility'
    )),
  title text not null default '',
  clean_title text not null default '',
  excerpt text not null default '',
  top_headings text[] not null default '{}',
  locale text not null default 'en',
  eligibility_status text not null default 'eligible'
    check (eligibility_status in ('eligible', 'redirect', 'noindex', 'excluded')),
  inbound_count integer not null default 0,
  lastmod timestamptz,
  content_hash text,
  synced_at timestamptz not null default now(),
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(clean_title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(replace(path, '/', ' '), '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(excerpt, '')), 'C')
  ) stored
);

create unique index if not exists studio_site_pages_user_site_url_uidx
  on public.studio_site_pages (user_id, site_id, canonical_url);

create index if not exists studio_site_pages_scope_eligibility_idx
  on public.studio_site_pages (user_id, site_id, eligibility_status, page_type);

create index if not exists studio_site_pages_fts_gin_idx
  on public.studio_site_pages using gin (search_vector);

alter table public.studio_site_pages enable row level security;

drop policy if exists "studio_site_pages_select_own" on public.studio_site_pages;
create policy "studio_site_pages_select_own"
  on public.studio_site_pages for select
  using (auth.uid() = user_id);

drop policy if exists "studio_site_pages_insert_own" on public.studio_site_pages;
create policy "studio_site_pages_insert_own"
  on public.studio_site_pages for insert
  with check (auth.uid() = user_id);

drop policy if exists "studio_site_pages_update_own" on public.studio_site_pages;
create policy "studio_site_pages_update_own"
  on public.studio_site_pages for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "studio_site_pages_delete_own" on public.studio_site_pages;
create policy "studio_site_pages_delete_own"
  on public.studio_site_pages for delete
  using (auth.uid() = user_id);

-- Security-invoker GIN Full-Text Search RPC (inherits caller RLS automatically; search_path locked)
create or replace function public.search_studio_site_pages(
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
    select websearch_to_tsquery('simple', coalesce(nullif(trim(p_query), ''), '')) as tsq
  )
  select
    p.id,
    p.canonical_url,
    p.path,
    p.page_type,
    p.clean_title,
    p.excerpt,
    p.inbound_count,
    p.lastmod,
    ts_rank_cd(p.search_vector, q.tsq) as rank
  from public.studio_site_pages p
  cross join q
  where p.user_id = auth.uid()
    and p.site_id = p_site_id
    and p.eligibility_status = 'eligible'
    and p.page_type <> 'utility'
    and (
      q.tsq is null
      or q.tsq = ''::tsquery
      or p.search_vector @@ q.tsq
    )
  order by
    case when q.tsq is not null and q.tsq <> ''::tsquery then ts_rank_cd(p.search_vector, q.tsq) else 0 end desc,
    p.lastmod desc nulls last,
    p.inbound_count asc
  limit greatest(1, least(coalesce(p_limit, 24), 60));
$$;

revoke all on function public.search_studio_site_pages(text, text, integer) from public;
grant execute on function public.search_studio_site_pages(text, text, integer) to authenticated;
