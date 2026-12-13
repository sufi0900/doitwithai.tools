create table public.writer_cloud_projects (
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id text not null check (char_length(project_id) between 1 and 180),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and (payload ->> 'projectId') is not distinct from project_id
    and octet_length(payload::text) <= 4000000
  ),
  saved_at timestamptz not null default now(),
  primary key (user_id, project_id)
);

alter table public.writer_cloud_projects enable row level security;
revoke all on public.writer_cloud_projects from public, anon, authenticated;
grant select, insert, update on public.writer_cloud_projects to authenticated;

create policy writer_cloud_projects_owner on public.writer_cloud_projects
  for all to authenticated
  using (
    user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
  )
  with check (
    user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
  );
