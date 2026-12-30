-- Self-Hosted Contact Inbox v2:
-- 5-Layer Fair Anti-Spam, Per-Email/Domain/User/IP Checkpoints,
-- 24h Message Deduplication, Signed-In Fairness, and Auto-Expiring Temp Blocks.

begin;

alter table public.contact_submissions
  add column if not exists user_id uuid,
  add column if not exists is_signed_in boolean not null default false,
  add column if not exists message_hash text;

create index if not exists idx_contact_submissions_email_created
  on public.contact_submissions (email, created_at desc);

create index if not exists idx_contact_submissions_domain_created
  on public.contact_submissions (sender_domain, created_at desc);

create index if not exists idx_contact_submissions_user_created
  on public.contact_submissions (user_id, created_at desc)
  where user_id is not null;

create index if not exists idx_contact_submissions_msg_hash_created
  on public.contact_submissions (message_hash, created_at desc)
  where message_hash is not null;

alter table public.contact_blocklist
  add column if not exists expires_at timestamptz,
  add column if not exists auto_blocked boolean not null default false;

create index if not exists idx_contact_blocklist_active
  on public.contact_blocklist (match_type, match_value)
  where expires_at is null;

-- Write-only public ingest RPC v2 with isolated per-email, custom-domain,
-- message-dedup, signed-in user_id vs anonymous ip_hash fairness, and auto-temp-block.
create or replace function public.submit_contact_inquiry_v2(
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
  p_user_agent text default null,
  p_user_id uuid default null,
  p_message_hash text default null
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
  v_msg_hash text := nullif(left(trim(coalesce(p_message_hash, '')), 64), '');
  v_is_signed_in boolean := (p_user_id is not null);
  v_is_public_mail boolean := false;
  v_cnt integer := 0;
  v_spam_cnt integer := 0;
  v_id uuid;
  v_public_domains text[] := array[
    'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
    'yahoo.com', 'ymail.com', 'icloud.com', 'me.com', 'mac.com',
    'proton.me', 'protonmail.com', 'aol.com', 'zoho.com', 'gmx.com', 'mail.com', 'fastmail.com'
  ];
begin
  if char_length(v_name) < 1 or char_length(v_email) < 3 or position('@' in v_email) < 2 then
    raise exception 'Invalid name or email address.' using errcode = '22023';
  end if;
  if char_length(v_message) < 5 then
    raise exception 'Message must be at least 5 characters.' using errcode = '22023';
  end if;

  v_domain := lower(split_part(v_email, '@', 2));
  v_is_public_mail := (v_domain = any(v_public_domains));

  -- 1) Active blocklist check (respects expires_at for temporary auto-blocks)
  if exists (
    select 1
    from public.contact_blocklist b
    where (b.expires_at is null or b.expires_at > now())
      and (
        (b.match_type = 'email' and b.match_value = v_email)
        or (b.match_type = 'domain' and b.match_value = v_domain)
        or (not v_is_signed_in and v_ip_hash is not null and b.match_type = 'ip_hash' and b.match_value = v_ip_hash)
      )
  ) then
    return jsonb_build_object('accepted', true, 'blocked', true);
  end if;

  -- 2) 24-hour identical-message deduplication (stops copy-paste bots rotating IPs & emails)
  if v_msg_hash is not null then
    select count(*)::integer into v_cnt
    from public.contact_submissions
    where message_hash = v_msg_hash
      and created_at > now() - interval '24 hours';
    if v_cnt >= 1 then
      return jsonb_build_object(
        'accepted', false,
        'rateLimited', true,
        'code', 'duplicate_message',
        'retryAfterSec', 3600
      );
    end if;
  end if;

  -- 3) Isolated Per-Sender Email checkpoints (NEVER affects other users!)
  select count(*)::integer into v_cnt
  from public.contact_submissions
  where email = v_email
    and created_at > now() - interval '60 seconds';
  if v_cnt >= 1 then
    return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'email_burst', 'retryAfterSec', 60);
  end if;

  select count(*)::integer into v_cnt
  from public.contact_submissions
  where email = v_email
    and created_at > now() - interval '60 minutes';
  if v_cnt >= 3 then
    return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'email_hourly', 'retryAfterSec', 900);
  end if;

  select count(*)::integer into v_cnt
  from public.contact_submissions
  where email = v_email
    and created_at > now() - interval '24 hours';
  if v_cnt >= 6 then
    return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'email_daily', 'retryAfterSec', 3600);
  end if;

  -- 4) Custom domain velocity guard (excludes gmail/outlook/yahoo/icloud/etc.)
  if not v_is_public_mail and char_length(v_domain) >= 3 then
    select count(*)::integer into v_cnt
    from public.contact_submissions
    where sender_domain = v_domain
      and created_at > now() - interval '10 minutes';
    if v_cnt >= 3 then
      return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'domain_burst', 'retryAfterSec', 600);
    end if;

    select count(*)::integer into v_cnt
    from public.contact_submissions
    where sender_domain = v_domain
      and created_at > now() - interval '24 hours';
    if v_cnt >= 8 then
      return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'domain_daily', 'retryAfterSec', 3600);
    end if;
  end if;

  -- 5) Fair Signed-In (user_id) vs Anonymous (ip_hash) checkpoints
  if v_is_signed_in then
    select count(*)::integer into v_cnt
    from public.contact_submissions
    where user_id = p_user_id
      and created_at > now() - interval '2 minutes';
    if v_cnt >= 3 then
      return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'user_burst', 'retryAfterSec', 120);
    end if;

    select count(*)::integer into v_cnt
    from public.contact_submissions
    where user_id = p_user_id
      and created_at > now() - interval '60 minutes';
    if v_cnt >= 8 then
      return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'user_hourly', 'retryAfterSec', 900);
    end if;

    select count(*)::integer into v_cnt
    from public.contact_submissions
    where user_id = p_user_id
      and created_at > now() - interval '24 hours';
    if v_cnt >= 20 then
      return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'user_daily', 'retryAfterSec', 3600);
    end if;
  elsif v_ip_hash is not null then
    select count(*)::integer into v_cnt
    from public.contact_submissions
    where ip_hash = v_ip_hash
      and is_signed_in = false
      and created_at > now() - interval '2 minutes';
    if v_cnt >= 2 then
      return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'ip_burst', 'retryAfterSec', 120);
    end if;

    select count(*)::integer into v_cnt
    from public.contact_submissions
    where ip_hash = v_ip_hash
      and is_signed_in = false
      and created_at > now() - interval '60 minutes';
    if v_cnt >= 5 then
      return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'ip_hourly', 'retryAfterSec', 900);
    end if;

    select count(*)::integer into v_cnt
    from public.contact_submissions
    where ip_hash = v_ip_hash
      and is_signed_in = false
      and created_at > now() - interval '24 hours';
    if v_cnt >= 12 then
      return jsonb_build_object('accepted', false, 'rateLimited', true, 'code', 'ip_daily', 'retryAfterSec', 3600);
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
    user_agent,
    user_id,
    is_signed_in,
    message_hash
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
    v_user_agent,
    p_user_id,
    v_is_signed_in,
    v_msg_hash
  )
  returning id into v_id;

  -- 6) Auto-temp-block repeat spammers (scoped to email or custom domain — never a shared IP!)
  if v_status = 'spam' then
    select count(*)::integer into v_spam_cnt
    from public.contact_submissions
    where email = v_email
      and status = 'spam'
      and created_at > now() - interval '24 hours';

    if v_spam_cnt >= 3 then
      insert into public.contact_blocklist (match_type, match_value, reason, expires_at, auto_blocked)
      values (
        case when not v_is_public_mail then 'domain' else 'email' end,
        case when not v_is_public_mail then v_domain else v_email end,
        'Auto-blocked (24h): repeated spam submissions',
        now() + interval '24 hours',
        true
      )
      on conflict (match_type, match_value)
      do update set
        expires_at = greatest(coalesce(public.contact_blocklist.expires_at, now()), excluded.expires_at),
        reason = excluded.reason;
    end if;
  end if;

  return jsonb_build_object(
    'accepted', true,
    'blocked', false,
    'id', v_id,
    'status', v_status
  );
end;
$$;

revoke all on function public.submit_contact_inquiry_v2(
  text, text, text, text, text, text, text, text, integer, text[], text, text, uuid, text
) from public;
grant execute on function public.submit_contact_inquiry_v2(
  text, text, text, text, text, text, text, text, integer, text[], text, text, uuid, text
) to anon, authenticated, service_role;

-- Update Admin Inbox read RPC to expose userId, isSignedIn, and blocklist autoBlocked/expiresAt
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
      c.user_id as "userId",
      c.is_signed_in as "isSignedIn",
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
      auto_blocked as "autoBlocked",
      expires_at as "expiresAt",
      created_at as "createdAt"
    from public.contact_blocklist
    where expires_at is null or expires_at > now()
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

commit;
