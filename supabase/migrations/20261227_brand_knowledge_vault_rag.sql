begin;

-- Ensure pgvector is active (already enabled in 20261130_agency_practitioner_pgvector_kb.sql)
create extension if not exists vector;

-- 1. Lightweight Asset Metadata Table (loaded by Studio UI — ZERO chunk bodies or vectors!)
create table if not exists public.studio_knowledge_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id text not null,
  title text not null,
  asset_kind text not null check (
    asset_kind in ('instruction', 'document', 'url', 'video', 'image')
  ),
  scope text not null default 'topic_scoped' check (
    scope in ('always_on', 'topic_scoped', 'article_only')
  ),
  source_url text,
  allow_url_citation boolean not null default false,
  -- Image-specific fields (stored in Cloudflare R2, never as base64 in Postgres!)
  r2_key text,
  public_image_url text,
  allow_image_placement boolean not null default false,
  image_alt_text text,
  image_caption text,
  -- Semantic metadata & lightweight summary for UI + topic boost
  topic_tags text[] not null default '{}',
  pillar_label text,
  asset_summary text not null default '',
  atomic_facts jsonb not null default '[]'::jsonb,
  content_hash text,
  char_count integer not null default 0,
  chunk_count integer not null default 0,
  status text not null default 'ready' check (status in ('processing', 'ready', 'failed')),
  error_message text,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Chunk + Hybrid Search Table (NEVER queried on Studio boot — queried ONLY via RAG RPC!)
create table if not exists public.studio_knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null references public.studio_knowledge_assets(id) on delete cascade,
  user_id uuid not null,
  site_id text not null,
  chunk_index integer not null,
  section_heading text not null default '',
  timestamp_label text,
  content text not null,
  token_estimate integer not null default 0,
  search_vector tsvector generated always as (
    to_tsvector('english', coalesce(section_heading, '') || ' ' || coalesce(content, ''))
  ) stored,
  embedding vector(768),
  created_at timestamptz not null default now()
);

-- 3. Strategic Indexes (Tenant-first, FK-indexed, GIN FTS, HNSW vector)
create index if not exists studio_ka_user_site_enabled_idx
  on public.studio_knowledge_assets (user_id, site_id, enabled, scope, updated_at desc);

create index if not exists studio_kc_asset_id_idx
  on public.studio_knowledge_chunks (asset_id, chunk_index);

create index if not exists studio_kc_user_site_idx
  on public.studio_knowledge_chunks (user_id, site_id);

create index if not exists studio_kc_fts_gin_idx
  on public.studio_knowledge_chunks using gin (search_vector);

create index if not exists studio_kc_embedding_hnsw_idx
  on public.studio_knowledge_chunks
  using hnsw (embedding vector_cosine_ops)
  with (m = 16, ef_construction = 64);

-- 4. High-Performance RLS (wrapped `(select auth.uid())` so Postgres caches per query)
alter table public.studio_knowledge_assets enable row level security;
alter table public.studio_knowledge_chunks enable row level security;

drop policy if exists studio_ka_owner_all on public.studio_knowledge_assets;
create policy studio_ka_owner_all on public.studio_knowledge_assets
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists studio_kc_owner_all on public.studio_knowledge_chunks;
create policy studio_kc_owner_all on public.studio_knowledge_chunks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5. Hybrid RRF Retrieval RPC (Vector + FTS + Reciprocal Rank Fusion + Hard Relevance Gate)
create or replace function public.search_brand_knowledge_rag(
  p_user_id uuid,
  p_site_id text,
  p_query_text text,
  p_query_embedding vector(768) default null,
  p_match_count integer default 8,
  p_min_similarity double precision default 0.42,
  p_rrf_k integer default 60
)
returns table (
  chunk_id uuid,
  asset_id uuid,
  asset_title text,
  asset_kind text,
  source_url text,
  allow_url_citation boolean,
  public_image_url text,
  allow_image_placement boolean,
  image_alt_text text,
  section_heading text,
  timestamp_label text,
  content text,
  cosine_similarity double precision,
  fts_rank double precision,
  rrf_score double precision
)
language sql
stable
security definer
set search_path = public, extensions
as $$
  with active_assets as (
    select
      a.id, a.title, a.asset_kind, a.source_url, a.allow_url_citation,
      a.public_image_url, a.allow_image_placement, a.image_alt_text
    from public.studio_knowledge_assets a
    where a.user_id = p_user_id
      and a.site_id = p_site_id
      and a.enabled = true
      and a.status = 'ready'
      and a.scope = 'topic_scoped'
  ),
  vec as (
    select
      c.id,
      (1.0 - (c.embedding <=> p_query_embedding))::double precision as sim,
      row_number() over (order by c.embedding <=> p_query_embedding asc) as r
    from public.studio_knowledge_chunks c
    join active_assets a on a.id = c.asset_id
    where p_query_embedding is not null
      and c.user_id = p_user_id
      and c.site_id = p_site_id
      and c.embedding is not null
      and (1.0 - (c.embedding <=> p_query_embedding)) >= p_min_similarity
    order by c.embedding <=> p_query_embedding asc
    limit 40
  ),
  q as (
    select public.build_studio_rag_tsquery(p_query_text) as tsq
  ),
  fts as (
    select
      c.id,
      ts_rank_cd(c.search_vector, q.tsq, 32)::double precision as fts_r,
      row_number() over (order by ts_rank_cd(c.search_vector, q.tsq, 32) desc) as r
    from public.studio_knowledge_chunks c
    join active_assets a on a.id = c.asset_id
    cross join q
    where q.tsq is not null
      and c.user_id = p_user_id
      and c.site_id = p_site_id
      and c.search_vector @@ q.tsq
    order by ts_rank_cd(c.search_vector, q.tsq, 32) desc
    limit 40
  ),
  fused as (
    select
      coalesce(v.id, f.id) as id,
      coalesce(v.sim, 0.0) as cosine_similarity,
      coalesce(f.fts_r, 0.0) as fts_rank,
      (coalesce(1.0 / (p_rrf_k + v.r), 0.0) + coalesce(1.0 / (p_rrf_k + f.r), 0.0))::double precision as rrf_score
    from vec v
    full outer join fts f on v.id = f.id
  ),
  per_asset_capped as (
    select
      f.*,
      c.asset_id,
      c.section_heading,
      c.timestamp_label,
      c.content,
      row_number() over (partition by c.asset_id order by f.rrf_score desc) as asset_rn
    from fused f
    join public.studio_knowledge_chunks c on c.id = f.id
  )
  select
    p.id as chunk_id,
    a.id as asset_id,
    a.title as asset_title,
    a.asset_kind,
    a.source_url,
    a.allow_url_citation,
    a.public_image_url,
    a.allow_image_placement,
    a.image_alt_text,
    p.section_heading,
    p.timestamp_label,
    p.content,
    p.cosine_similarity,
    p.fts_rank,
    p.rrf_score
  from per_asset_capped p
  join active_assets a on a.id = p.asset_id
  where p.asset_rn <= 2
  order by p.rrf_score desc
  limit greatest(1, least(coalesce(p_match_count, 8), 20));
$$;

revoke all on function public.search_brand_knowledge_rag(uuid, text, text, vector, integer, double precision, integer) from public, anon, authenticated;
grant execute on function public.search_brand_knowledge_rag(uuid, text, text, vector, integer, double precision, integer) to service_role;

-- 6. Authenticated (RLS-scoped) wrapper so user-session API routes can call Hybrid RAG safely
create or replace function public.search_brand_knowledge_rag_auth(
  p_site_id text,
  p_query_text text,
  p_query_embedding vector(768) default null,
  p_match_count integer default 8,
  p_min_similarity double precision default 0.42
)
returns table (
  chunk_id uuid,
  asset_id uuid,
  asset_title text,
  asset_kind text,
  source_url text,
  allow_url_citation boolean,
  public_image_url text,
  allow_image_placement boolean,
  image_alt_text text,
  section_heading text,
  timestamp_label text,
  content text,
  cosine_similarity double precision,
  fts_rank double precision,
  rrf_score double precision
)
language sql
stable
security definer
set search_path = public, extensions
as $$
  select *
  from public.search_brand_knowledge_rag(
    (select auth.uid()),
    p_site_id,
    p_query_text,
    p_query_embedding,
    p_match_count,
    p_min_similarity,
    60
  )
  where (select auth.uid()) is not null;
$$;

revoke all on function public.search_brand_knowledge_rag_auth(text, text, vector, integer, double precision) from public, anon;
grant execute on function public.search_brand_knowledge_rag_auth(text, text, vector, integer, double precision) to authenticated;

commit;
