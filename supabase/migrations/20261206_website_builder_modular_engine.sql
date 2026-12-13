-- Phase W1: Zero-Bloat Modular AI Website Builder Tables (Strict Owner RLS)
-- Stores templates, reusable presets, 4-mode tool catalogs, pricing cards,
-- custom tool code submissions (admin review queue), and Content Writer -> Builder Blog posts.

-- 1. Pure-JSON Template & Block Preset Catalogs (0 bytes Worker bundle growth)
create table if not exists public.builder_templates (
  id text primary key,
  name text not null,
  category text not null default 'multi-tool',
  description text not null default '',
  thumbnail_url text,
  blueprint_json jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger builder_templates_updated_at_trg
  before update on public.builder_templates
  for each row
  execute function public.studio_set_updated_at();

alter table public.builder_templates enable row level security;
grant select on public.builder_templates to anon, authenticated;

create policy builder_templates_public_read on public.builder_templates
  for select to anon, authenticated
  using (is_published = true);

create table if not exists public.builder_block_presets (
  id text primary key,
  section_type text not null,
  variant_name text not null,
  label text not null,
  preset_json jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.builder_block_presets enable row level security;
grant select on public.builder_block_presets to anon, authenticated;

create policy builder_block_presets_public_read on public.builder_block_presets
  for select to anon, authenticated
  using (is_published = true);

-- 2. Direct Content Writer -> Website Builder Blog Posts (`builder_site_posts`)
create table if not exists public.builder_site_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id text not null,
  slug text not null,
  title text not null,
  meta_title text not null default '',
  meta_description text not null default '',
  excerpt text not null default '',
  category text not null default 'Guides',
  featured_image_url text,
  featured_banner_config jsonb,
  markdown_body text not null default '',
  infographics_json jsonb not null default '[]'::jsonb,
  faq_json jsonb not null default '[]'::jsonb,
  schema_json_ld text,
  reading_time_min integer not null default 5 check (reading_time_min >= 1),
  status text not null default 'published' check (status in ('draft', 'published')),
  published_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists builder_site_posts_site_slug_uidx
  on public.builder_site_posts (site_id, lower(slug));

create index if not exists builder_site_posts_user_site_idx
  on public.builder_site_posts (user_id, site_id, updated_at desc);

create trigger builder_site_posts_updated_at_trg
  before update on public.builder_site_posts
  for each row
  execute function public.studio_set_updated_at();

alter table public.builder_site_posts enable row level security;
grant select on public.builder_site_posts to anon;
grant select, insert, update, delete on public.builder_site_posts to authenticated;

create policy builder_site_posts_public_published_read on public.builder_site_posts
  for select to anon
  using (status = 'published');

create policy builder_site_posts_owner_all on public.builder_site_posts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. Custom Tool Code Submission & Admin Review Queue (Intent B)
create table if not exists public.builder_custom_tool_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id text,
  tool_name text not null,
  desired_slug text not null,
  category text not null default 'Utility',
  source_framework text not null default 'html-js',
  description text not null default '',
  source_code text not null,
  status text not null default 'pending_review' check (status in ('pending_review', 'in_review', 'approved', 'rejected')),
  approved_tool_slug text,
  reviewer_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists builder_custom_tool_submissions_user_idx
  on public.builder_custom_tool_submissions (user_id, created_at desc);

create trigger builder_custom_tool_submissions_updated_at_trg
  before update on public.builder_custom_tool_submissions
  for each row
  execute function public.studio_set_updated_at();

alter table public.builder_custom_tool_submissions enable row level security;
revoke all on public.builder_custom_tool_submissions from anon;
grant select, insert, update, delete on public.builder_custom_tool_submissions to authenticated;

create policy builder_custom_tool_submissions_owner_all on public.builder_custom_tool_submissions
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
