alter table public.studio_user_entitlements
  add column if not exists cancel_requested_at timestamptz,
  add column if not exists cancel_reason text,
  add column if not exists past_due_since timestamptz;

create table if not exists public.studio_refund_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  creem_order_id text,
  creem_subscription_id text,
  creem_customer_id text,
  amount_cents integer,
  currency text not null default 'USD',
  reason text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'refunded', 'rejected')),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists idx_studio_refund_requests_user_id
  on public.studio_refund_requests (user_id, created_at desc);

create index if not exists idx_studio_refund_requests_status
  on public.studio_refund_requests (status, created_at desc);

create unique index if not exists idx_studio_refund_requests_unique_open_order
  on public.studio_refund_requests (user_id, creem_order_id)
  where creem_order_id is not null and status in ('pending', 'approved');

alter table public.studio_refund_requests enable row level security;

drop policy if exists "Users read own refund requests" on public.studio_refund_requests;
create policy "Users read own refund requests"
  on public.studio_refund_requests
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own refund requests" on public.studio_refund_requests;
create policy "Users insert own refund requests"
  on public.studio_refund_requests
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending');
