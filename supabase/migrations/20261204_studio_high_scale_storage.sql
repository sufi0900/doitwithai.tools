-- High-scale Studio persistence schema for sites, sitemap URLs, paginated keywords,
-- and R2 media assets (strict owner-only RLS via auth.uid() = user_id).

create or replace function public.studio_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Connected Studio sites (per-user Brand DNA & audit snapshot)
create table if not exists public.studio_sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  url text not null,
  niche text not null default '',
  audience text not null default '',
  core_offer_summary text,
  primary_goal text not null default '',
  brand_color_hex text not null default '#4F6BFF',
  content_pillars jsonb not null default '[]'::jsonb,
  audit_snapshot jsonb,
  plan_tier text not null default 'free',
  storage_bytes_used bigint not null default 0 check (storage_bytes_used >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists studio_sites_user_url_uidx
  on public.studio_sites (user_id, url);

create index if not exists studio_sites_user_updated_idx
  on public.studio_sites (user_id, updated_at desc);

create trigger studio_sites_updated_at_trg
  before update on public.studio_sites
  for each row
  execute function public.studio_set_updated_at();

alter table public.studio_sites enable row level security;
revoke all on public.studio_sites from anon;
grant select, insert, update, delete on public.studio_sites to authenticated;

create policy studio_sites_owner_all on public.studio_sites
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 2. Synced XML sitemap URLs (2,500+ URLs per site)
create table if not exists public.studio_sitemap_urls (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.studio_sites(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null,
  path_hash text not null,
  title text not null default '',
  created_at timestamptz not null default now()
);

create unique index if not exists studio_sitemap_urls_site_path_hash_uidx
  on public.studio_sitemap_urls (site_id, path_hash);

create index if not exists studio_sitemap_urls_user_site_idx
  on public.studio_sitemap_urls (user_id, site_id);

alter table public.studio_sitemap_urls enable row level security;
revoke all on public.studio_sitemap_urls from anon;
grant select, insert, update, delete on public.studio_sitemap_urls to authenticated;

create policy studio_sitemap_urls_owner_all on public.studio_sitemap_urls
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. Saved & discovered keywords (10,000+ keywords per user with 50/page pagination)
create table if not exists public.studio_keywords (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.studio_sites(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  keyword text not null,
  cluster_name text not null default '',
  intent text not null default 'informational',
  funnel_stage text not null default 'TOFU',
  kd_estimate integer,
  suggested_title text not null default '',
  suggested_slug text not null default '',
  article_angle text not null default '',
  status text not null default 'to-write',
  cannibalization_status text not null default 'clear',
  overlap_url text,
  created_at timestamptz not null default now()
);

create index if not exists studio_keywords_site_status_created_idx
  on public.studio_keywords (site_id, status, created_at desc);

create index if not exists studio_keywords_user_site_idx
  on public.studio_keywords (user_id, site_id);

create unique index if not exists studio_keywords_site_lower_kw_uidx
  on public.studio_keywords (site_id, lower(keyword));

alter table public.studio_keywords enable row level security;
revoke all on public.studio_keywords from anon;
grant select, insert, update, delete on public.studio_keywords to authenticated;

create policy studio_keywords_owner_all on public.studio_keywords
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 4. Tracked R2 media assets & byte usage per user
create table if not exists public.studio_media_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid references public.studio_sites(id) on delete set null,
  project_id text,
  r2_key text not null unique,
  mime_type text not null,
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  kind text not null default 'image',
  created_at timestamptz not null default now()
);

create index if not exists studio_media_assets_user_created_idx
  on public.studio_media_assets (user_id, created_at desc);

create index if not exists studio_media_assets_site_idx
  on public.studio_media_assets (site_id);

create index if not exists studio_media_assets_project_idx
  on public.studio_media_assets (project_id);

alter table public.studio_media_assets enable row level security;
revoke all on public.studio_media_assets from anon;
grant select, insert, update, delete on public.studio_media_assets to authenticated;

create policy studio_media_assets_owner_all on public.studio_media_assets
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
