-- Admin Studio: Full User Deletion & Test-Account Reset RPC
-- Protected by studio_admin_private.assert_directory_key() (SHA-256 X-Studio-Admin-Directory-Key).
-- Deletes all user-owned Studio/Writer/Tool/Builder rows across public.*, optionally resets
-- studio_domain_free_usage rows associated with the user's domains, and deletes auth.users so
-- the exact same Google account can sign back in as a brand-new Free user from scratch.
begin;

create or replace function public.studio_admin_delete_user_v1(
  p_target_user_id uuid,
  p_clear_domain_usage boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_domains text[] := '{}'::text[];
  v_deleted_domains integer := 0;
  v_table text;
  v_row_count bigint;
  v_total_rows bigint := 0;
  v_details jsonb := '{}'::jsonb;
  v_user_id_tables text[] := array[
    'ai_agent_eval_logs',
    'builder_custom_tool_submissions',
    'builder_site_posts',
    'composable_ai_credit_ledger',
    'studio_backlinks',
    'studio_entitlement_events',
    'studio_keywords',
    'studio_media_assets',
    'studio_monthly_quotas',
    'studio_outreach_campaigns',
    'studio_page_audits',
    'studio_private_documents',
    'studio_site_integrations',
    'studio_site_pages',
    'studio_sitemap_urls',
    'studio_sites',
    'studio_technical_audits',
    'studio_usage_ledger',
    'studio_user_entitlements',
    'studio_user_notifications',
    'tool_bookmarks',
    'tool_likes',
    'tool_subscriptions',
    'user_privacy_preferences',
    'writer_assistant_threads',
    'writer_cloud_projects'
  ];
  v_owner_id_tables text[] := array[
    'website_agent_events',
    'website_agent_settings',
    'website_content_connections',
    'website_interview_meter',
    'website_opportunity_shares',
    'website_professional_memory',
    'website_projects',
    'website_publications',
    'website_revisions',
    'website_share_feedback',
    'website_share_opens',
    'website_visitor_documents'
  ];
begin
  perform studio_admin_private.assert_directory_key();

  if p_target_user_id is null then
    raise exception 'Invalid target user ID.' using errcode = '22023';
  end if;

  select email into v_email
  from auth.users
  where id = p_target_user_id;

  if not found then
    return null;
  end if;

  -- Capture normalized root domains connected by this user before deleting studio_sites/ledger
  if p_clear_domain_usage then
    select coalesce(array_agg(distinct d), '{}'::text[]) into v_domains
    from (
      select nullif(regexp_replace(lower(trim(regexp_replace(url, '^https?://', ''))), '^www\.', ''), '') as raw_host
      from public.studio_sites
      where user_id = p_target_user_id
      union
      select lower(trim(normalized_domain)) as raw_host
      from public.studio_usage_ledger
      where user_id = p_target_user_id and normalized_domain is not null
      union
      select normalized_domain as raw_host
      from public.studio_domain_free_usage
      where p_target_user_id = any(distinct_user_ids)
    ) t,
    lateral (select nullif(split_part(t.raw_host, '/', 1), '') as d) s
    where d is not null;

    -- Remove user's domain free-usage rows so test domains reset cleanly to 0/2
    if array_length(v_domains, 1) > 0 then
      delete from public.studio_domain_free_usage
      where normalized_domain = any(v_domains)
         or p_target_user_id = any(distinct_user_ids);
      get diagnostics v_deleted_domains = row_count;
    end if;
  else
    -- Still scrub the deleted UUID from distinct_user_ids without resetting counters
    update public.studio_domain_free_usage
    set distinct_user_ids = array_remove(distinct_user_ids, p_target_user_id)
    where p_target_user_id = any(distinct_user_ids);
  end if;

  -- Delete rows from every public.* table keyed by user_id
  foreach v_table in array v_user_id_tables loop
    if exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = v_table
        and column_name = 'user_id'
    ) then
      execute format('delete from public.%I where user_id = $1', v_table)
      using p_target_user_id;
      get diagnostics v_row_count = row_count;
      if v_row_count > 0 then
        v_total_rows := v_total_rows + v_row_count;
        v_details := v_details || jsonb_build_object(v_table, v_row_count);
      end if;
    end if;
  end loop;

  -- Delete rows from every public.* table keyed by owner_id
  foreach v_table in array v_owner_id_tables loop
    if exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = v_table
        and column_name = 'owner_id'
    ) then
      execute format('delete from public.%I where owner_id = $1', v_table)
      using p_target_user_id;
      get diagnostics v_row_count = row_count;
      if v_row_count > 0 then
        v_total_rows := v_total_rows + v_row_count;
        v_details := v_details || jsonb_build_object(v_table, v_row_count);
      end if;
    end if;
  end loop;

  -- Finally delete the auth.users record (cascades identities, sessions & refresh tokens)
  delete from auth.users where id = p_target_user_id;

  return jsonb_build_object(
    'ok', true,
    'deletedUserId', p_target_user_id,
    'email', v_email,
    'deletedRowsTotal', v_total_rows,
    'deletedDomainUsageRows', v_deleted_domains,
    'clearedDomains', to_jsonb(coalesce(v_domains, '{}'::text[])),
    'details', v_details
  );
end;
$$;

revoke all on function public.studio_admin_delete_user_v1(uuid, boolean) from public, authenticated;
grant execute on function public.studio_admin_delete_user_v1(uuid, boolean) to anon;

commit;
