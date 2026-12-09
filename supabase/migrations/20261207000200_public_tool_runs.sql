create table if not exists public.tool_usage_stats (
  tool_id text primary key check (tool_id ~ '^[a-z0-9-]{1,100}$'),
  run_count bigint not null default 0 check (run_count >= 0)
);
alter table public.tool_usage_stats enable row level security;
revoke all on public.tool_usage_stats from public, anon, authenticated;
grant select on public.tool_usage_stats to anon, authenticated;
drop policy if exists tool_usage_public_counts on public.tool_usage_stats;
create policy tool_usage_public_counts on public.tool_usage_stats for select to anon, authenticated using (true);

create table if not exists tool_private.run_receipts (
  run_id uuid primary key,
  created_at timestamptz not null default now()
);
create index if not exists tool_run_receipts_created_idx on tool_private.run_receipts (created_at);

create or replace function public.record_public_tool_run(p_tool_id text, p_run_id uuid)
returns bigint
language plpgsql security definer
set search_path = ''
as $$
declare updated_count bigint;
begin
  delete from tool_private.run_receipts where run_id in (
    select run_id from tool_private.run_receipts where created_at < now() - interval '1 day' limit 20
  );
  insert into tool_private.run_receipts (run_id) values (p_run_id) on conflict do nothing;
  if not found then
    return coalesce((select run_count from public.tool_usage_stats where tool_id = p_tool_id), 0);
  end if;

  insert into public.tool_usage_stats (tool_id, run_count) values (p_tool_id, 1)
    on conflict (tool_id) do update set run_count = public.tool_usage_stats.run_count + 1
    returning run_count into updated_count;
  return updated_count;
end;
$$;
revoke all on function public.record_public_tool_run(text, uuid) from public, anon, authenticated;
grant execute on function public.record_public_tool_run(text, uuid) to service_role;
