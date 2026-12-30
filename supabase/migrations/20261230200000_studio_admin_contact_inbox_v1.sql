-- Self-Hosted Contact & Inquiries Inbox (Replaces EmailJS)
-- Stores website contact submissions in Postgres with strict RLS,
-- write-only public ingest RPC (with blocklist + DB rate-limit fallback),
-- and Zero-Trust Admin Studio management RPCs protected by
-- studio_admin_private.assert_directory_key().

begin;

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 140),
  email text not null check (char_length(trim(email)) between 3 and 254),
  sender_domain text not null default '',
  category text not null default 'general'
    check (category in ('support_billing', 'partnership', 'feedback', 'tool_pitch', 'general')),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(trim(message)) between 5 and 5000),
  source_page text not null default '/contact' check (char_length(source_page) <= 200),
  status text not null default 'new'
    check (status in ('new', 'read', 'replied', 'archived', 'spam')),
  priority text not null default 'normal'
    check (priority in ('high', 'normal', 'low')),
  spam_score integer not null default 0 check (spam_score >= 0 and spam_score <= 100),
  spam_reasons text[] not null default '{}'::text[],
  admin_notes text not null default '' check (char_length(admin_notes) <= 2000),
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  replied_at timestamptz
);

create index if not exists idx_contact_submissions_status_created
  on public.contact_submissions (status, created_at desc);

create index if not exists idx_contact_submissions_category_created
  on public.contact_submissions (category, created_at desc);

create index if not exists idx_contact_submissions_created
  on public.contact_submissions (created_at desc);

create index if not exists idx_contact_submissions_ip_created
  on public.contact_submissions (ip_hash, created_at desc)
  where ip_hash is not null;

create index if not exists idx_contact_submissions_domain
  on public.contact_submissions (sender_domain);

create table if not exists public.contact_blocklist (
  id uuid primary key default gen_random_uuid(),
  match_type text not null check (match_type in ('domain', 'email', 'ip_hash')),
  match_value text not null check (char_length(trim(match_value)) between 2 and 254),
  reason text not null default '' check (char_length(reason) <= 300),
  created_at timestamptz not null default now(),
  unique (match_type, match_value)
);

alter table public.contact_submissions enable row level security;
alter table public.contact_blocklist enable row level security;

revoke all on table public.contact_submissions from public, anon, authenticated;
revoke all on table public.contact_blocklist from public, anon, authenticated;

-- 1) Write-only public ingest RPC (used by POST /api/contact on doitwithai.tools)
create or replace function public.submit_contact_inquiry_v1(
  p_name text,
  p_email text,
  p_category text default 'general',
  p_subject text default '',
  p_message text default '',
  p_source_page text default '/contact',
  p_status text default 'new',
  p_priority text default 'normal',
  p_spam_score integer default 0,
  p_spam_reasons text[] default '{}'::text[],
  p_ip_hash text default null,
  p_user_agent text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := left(trim(coalesce(p_name, '')), 140);
  v_email text := lower(left(trim(coalesce(p_email, '')), 254));
  v_domain text := '';
  v_category text := case
    when p_category in ('support_billing', 'partnership', 'feedback', 'tool_pitch', 'general') then p_category
    else 'general'
  end;
  v_subject text := left(trim(coalesce(p_subject, '')), 200);
  v_message text := left(trim(coalesce(p_message, '')), 5000);
  v_source_page text := left(trim(coalesce(p_source_page, '/contact')), 200);
  v_status text := case
    when p_status in ('new', 'spam') then p_status
    else 'new'
  end;
  v_priority text := case
    when p_priority in ('high', 'normal', 'low') then p_priority
    else 'normal'
  end;
  v_spam_score integer := greatest(0, least(100, coalesce(p_spam_score, 0)));
  v_ip_hash text := nullif(left(trim(coalesce(p_ip_hash, '')), 64), '');
  v_user_agent text := nullif(left(trim(coalesce(p_user_agent, '')), 280), '');
  v_recent_count integer := 0;
  v_id uuid;
begin
  if char_length(v_name) < 1 or char_length(v_email) < 3 or position('@' in v_email) < 2 then
    raise exception 'Invalid name or email address.' using errcode = '22023';
  end if;
  if char_length(v_message) < 5 then
    raise exception 'Message must be at least 5 characters.' using errcode = '22023';
  end if;

  v_domain := lower(split_part(v_email, '@', 2));

  -- Check owner blocklist (silently drop blocked senders without polluting Inbox)
  if exists (
    select 1
    from public.contact_blocklist b
    where (b.match_type = 'email' and b.match_value = v_email)
       or (b.match_type = 'domain' and b.match_value = v_domain)
       or (v_ip_hash is not null and b.match_type = 'ip_hash' and b.match_value = v_ip_hash)
  ) then
    return jsonb_build_object('accepted', true, 'blocked', true);
  end if;

  -- DB-level safety net rate limit (max 6 submissions/hour per IP hash)
  if v_ip_hash is not null then
    select count(*)::integer into v_recent_count
    from public.contact_submissions
    where ip_hash = v_ip_hash
      and created_at > now() - interval '60 minutes';

    if v_recent_count >= 6 then
      return jsonb_build_object('accepted', false, 'rateLimited', true);
    end if;
  end if;

  insert into public.contact_submissions (
    name,
    email,
    sender_domain,
    category,
    subject,
    message,
    source_page,
    status,
    priority,
    spam_score,
    spam_reasons,
    ip_hash,
    user_agent
  ) values (
    v_name,
    v_email,
    v_domain,
    v_category,
    v_subject,
    v_message,
    v_source_page,
    v_status,
    v_priority,
    v_spam_score,
    coalesce(p_spam_reasons, '{}'::text[]),
    v_ip_hash,
    v_user_agent
  )
  returning id into v_id;

  return jsonb_build_object(
    'accepted', true,
    'blocked', false,
    'id', v_id,
    'status', v_status
  );
end;
$$;

revoke all on function public.submit_contact_inquiry_v1(
  text, text, text, text, text, text, text, text, integer, text[], text, text
) from public;
grant execute on function public.submit_contact_inquiry_v1(
  text, text, text, text, text, text, text, text, integer, text[], text, text
) to anon, authenticated, service_role;

-- 2) Admin Studio: List & summarize Contact Inbox
create or replace function public.studio_admin_contact_inbox_v1(
  p_status text default 'inbox',
  p_category text default 'all',
  p_search text default '',
  p_page integer default 1,
  p_page_size integer default 25
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_page integer := greatest(1, least(1000, coalesce(p_page, 1)));
  v_page_size integer := greatest(5, least(100, coalesce(p_page_size, 25)));
  v_offset integer := (v_page - 1) * v_page_size;
  v_status text := lower(trim(coalesce(p_status, 'inbox')));
  v_category text := lower(trim(coalesce(p_category, 'all')));
  v_search text := trim(coalesce(p_search, ''));
  v_summary jsonb;
  v_items jsonb;
  v_blocklist jsonb;
  v_total_matches integer := 0;
begin
  perform studio_admin_private.assert_directory_key();

  select jsonb_build_object(
    'unreadCount', count(*) filter (where status = 'new'),
    'needsReplyCount', count(*) filter (where status in ('new', 'read')),
    'realTotal', count(*) filter (where status <> 'spam'),
    'supportCount', count(*) filter (where category = 'support_billing' and status <> 'spam' and status <> 'archived'),
    'partnershipCount', count(*) filter (where category = 'partnership' and status <> 'spam' and status <> 'archived'),
    'toolPitchCount', count(*) filter (where category = 'tool_pitch' and status <> 'spam' and status <> 'archived'),
    'repliedCount', count(*) filter (where status = 'replied'),
    'archivedCount', count(*) filter (where status = 'archived'),
    'spamCount', count(*) filter (where status = 'spam'),
    'totalCount', count(*)
  ) into v_summary
  from public.contact_submissions;

  select count(*)::integer into v_total_matches
  from public.contact_submissions c
  where (
      (v_status = 'inbox' and c.status in ('new', 'read', 'replied'))
      or (v_status = 'all')
      or (v_status in ('new', 'read', 'replied', 'archived', 'spam') and c.status = v_status)
    )
    and (
      v_category = 'all'
      or c.category = v_category
    )
    and (
      v_search = ''
      or c.name ilike '%' || v_search || '%'
      or c.email ilike '%' || v_search || '%'
      or c.subject ilike '%' || v_search || '%'
      or c.message ilike '%' || v_search || '%'
      or c.sender_domain ilike '%' || v_search || '%'
    );

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_items
  from (
    select
      c.id,
      c.name,
      c.email,
      c.sender_domain as "senderDomain",
      c.category,
      c.subject,
      c.message,
      c.source_page as "sourcePage",
      c.status,
      c.priority,
      c.spam_score as "spamScore",
      c.spam_reasons as "spamReasons",
      c.admin_notes as "adminNotes",
      c.ip_hash as "ipHash",
      c.created_at as "createdAt",
      c.updated_at as "updatedAt",
      c.replied_at as "repliedAt"
    from public.contact_submissions c
    where (
        (v_status = 'inbox' and c.status in ('new', 'read', 'replied'))
        or (v_status = 'all')
        or (v_status in ('new', 'read', 'replied', 'archived', 'spam') and c.status = v_status)
      )
      and (
        v_category = 'all'
        or c.category = v_category
      )
      and (
        v_search = ''
        or c.name ilike '%' || v_search || '%'
        or c.email ilike '%' || v_search || '%'
        or c.subject ilike '%' || v_search || '%'
        or c.message ilike '%' || v_search || '%'
        or c.sender_domain ilike '%' || v_search || '%'
      )
    order by c.created_at desc
    limit v_page_size
    offset v_offset
  ) t;

  select coalesce(jsonb_agg(row_to_json(b)), '[]'::jsonb) into v_blocklist
  from (
    select
      id,
      match_type as "matchType",
      match_value as "matchValue",
      reason,
      created_at as "createdAt"
    from public.contact_blocklist
    order by created_at desc
    limit 100
  ) b;

  return jsonb_build_object(
    'summary', v_summary,
    'items', v_items,
    'blocklist', v_blocklist,
    'pagination', jsonb_build_object(
      'page', v_page,
      'pageSize', v_page_size,
      'totalMatches', v_total_matches,
      'hasMore', (v_offset + v_page_size) < v_total_matches
    )
  );
end;
$$;

revoke all on function public.studio_admin_contact_inbox_v1(text, text, text, integer, integer) from public;
grant execute on function public.studio_admin_contact_inbox_v1(text, text, text, integer, integer) to anon, authenticated, service_role;

-- 3) Admin Studio: Update single contact submission (status, category, priority, notes)
create or replace function public.studio_admin_contact_update_v1(
  p_id uuid,
  p_status text default null,
  p_category text default null,
  p_priority text default null,
  p_admin_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.contact_submissions;
begin
  perform studio_admin_private.assert_directory_key();

  if p_id is null then
    raise exception 'Invalid submission ID.' using errcode = '22023';
  end if;

  update public.contact_submissions
  set
    status = case
      when p_status in ('new', 'read', 'replied', 'archived', 'spam') then p_status
      else status
    end,
    category = case
      when p_category in ('support_billing', 'partnership', 'feedback', 'tool_pitch', 'general') then p_category
      else category
    end,
    priority = case
      when p_priority in ('high', 'normal', 'low') then p_priority
      else priority
    end,
    admin_notes = case
      when p_admin_notes is not null then left(p_admin_notes, 2000)
      else admin_notes
    end,
    replied_at = case
      when p_status = 'replied' and replied_at is null then now()
      else replied_at
    end,
    updated_at = now()
  where id = p_id
  returning * into v_row;

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'id', v_row.id,
    'status', v_row.status,
    'category', v_row.category,
    'priority', v_row.priority,
    'adminNotes', v_row.admin_notes,
    'repliedAt', v_row.replied_at,
    'updatedAt', v_row.updated_at
  );
end;
$$;

revoke all on function public.studio_admin_contact_update_v1(uuid, text, text, text, text) from public;
grant execute on function public.studio_admin_contact_update_v1(uuid, text, text, text, text) to anon, authenticated, service_role;

-- 4) Admin Studio: Delete one submission or bulk-clear all spam
create or replace function public.studio_admin_contact_delete_v1(
  p_id uuid default null,
  p_clear_all_spam boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted integer := 0;
begin
  perform studio_admin_private.assert_directory_key();

  if p_clear_all_spam is true then
    delete from public.contact_submissions where status = 'spam';
    get diagnostics v_deleted = row_count;
    return jsonb_build_object('deleted', v_deleted, 'mode', 'clear_spam');
  end if;

  if p_id is null then
    raise exception 'Submission ID is required.' using errcode = '22023';
  end if;

  delete from public.contact_submissions where id = p_id;
  get diagnostics v_deleted = row_count;
  return jsonb_build_object('deleted', v_deleted, 'mode', 'single', 'id', p_id);
end;
$$;

revoke all on function public.studio_admin_contact_delete_v1(uuid, boolean) from public;
grant execute on function public.studio_admin_contact_delete_v1(uuid, boolean) to anon, authenticated, service_role;

-- 5) Admin Studio: Add or remove blocklist rule (domain, email, or ip_hash)
create or replace function public.studio_admin_contact_block_v1(
  p_action text,
  p_match_type text,
  p_match_value text,
  p_reason text default '',
  p_mark_existing_spam boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_action text := lower(trim(coalesce(p_action, 'add')));
  v_type text := lower(trim(coalesce(p_match_type, '')));
  v_val text := lower(trim(coalesce(p_match_value, '')));
  v_marked integer := 0;
begin
  perform studio_admin_private.assert_directory_key();

  if v_type not in ('domain', 'email', 'ip_hash') or char_length(v_val) < 2 then
    raise exception 'Invalid blocklist rule.' using errcode = '22023';
  end if;

  if v_action = 'remove' then
    delete from public.contact_blocklist
    where match_type = v_type and match_value = v_val;
    return jsonb_build_object('action', 'removed', 'matchType', v_type, 'matchValue', v_val);
  end if;

  insert into public.contact_blocklist (match_type, match_value, reason)
  values (v_type, v_val, left(trim(coalesce(p_reason, '')), 300))
  on conflict (match_type, match_value)
  do update set reason = excluded.reason;

  if p_mark_existing_spam is true then
    if v_type = 'domain' then
      update public.contact_submissions
      set status = 'spam', updated_at = now()
      where sender_domain = v_val and status <> 'spam';
      get diagnostics v_marked = row_count;
    elsif v_type = 'email' then
      update public.contact_submissions
      set status = 'spam', updated_at = now()
      where email = v_val and status <> 'spam';
      get diagnostics v_marked = row_count;
    elsif v_type = 'ip_hash' then
      update public.contact_submissions
      set status = 'spam', updated_at = now()
      where ip_hash = v_val and status <> 'spam';
      get diagnostics v_marked = row_count;
    end if;
  end if;

  return jsonb_build_object(
    'action', 'added',
    'matchType', v_type,
    'matchValue', v_val,
    'markedSpamCount', v_marked
  );
end;
$$;

revoke all on function public.studio_admin_contact_block_v1(text, text, text, text, boolean) from public;
grant execute on function public.studio_admin_contact_block_v1(text, text, text, text, boolean) to anon, authenticated, service_role;

commit;
