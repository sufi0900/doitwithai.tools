create table if not exists public.builder_public_snapshots (
  user_id uuid not null,
  kind text not null check (kind in ('builder_site', 'builder_index')),
  project_id text not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 64),
  document jsonb not null check (jsonb_typeof(document) = 'object' and octet_length(document::text) <= 4000000),
  published_at timestamptz not null default now(),
  primary key (user_id, kind, project_id),
  unique (kind, slug),
  foreign key (user_id, kind, project_id)
    references public.studio_private_documents (user_id, kind, document_id) on delete cascade
);

alter table public.builder_public_snapshots enable row level security;
revoke all on public.builder_public_snapshots from public, anon, authenticated;
grant select (kind, slug, document, published_at) on public.builder_public_snapshots to anon, authenticated;
grant select, insert, update, delete on public.builder_public_snapshots to service_role;
drop policy if exists public_builder_snapshot_read on public.builder_public_snapshots;
create policy public_builder_snapshot_read on public.builder_public_snapshots for select to anon, authenticated using (true);
