-- Studio DoIt AI multi-thread persistent chat history (RLS-hardened)
create table if not exists public.studio_ai_threads (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  site_id text not null,
  title text not null default 'Strategy Chat',
  summary text,
  messages_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists studio_ai_threads_user_site_updated_idx
  on public.studio_ai_threads (user_id, site_id, updated_at desc);

alter table public.studio_ai_threads enable row level security;

drop policy if exists studio_ai_threads_select_own on public.studio_ai_threads;
create policy studio_ai_threads_select_own
  on public.studio_ai_threads
  for select
  using ((select auth.uid()) = user_id);

drop policy if exists studio_ai_threads_insert_own on public.studio_ai_threads;
create policy studio_ai_threads_insert_own
  on public.studio_ai_threads
  for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists studio_ai_threads_update_own on public.studio_ai_threads;
create policy studio_ai_threads_update_own
  on public.studio_ai_threads
  for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists studio_ai_threads_delete_own on public.studio_ai_threads;
create policy studio_ai_threads_delete_own
  on public.studio_ai_threads
  for delete
  using ((select auth.uid()) = user_id);
