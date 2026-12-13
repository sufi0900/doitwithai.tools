-- Child records must belong to the same account as the connected website.
do $$
declare
  relation_name text;
begin
  foreach relation_name in array array[
    'studio_sitemap_urls', 'studio_keywords', 'studio_media_assets', 'studio_page_audits',
    'studio_technical_audits', 'studio_backlinks', 'studio_outreach_campaigns', 'studio_usage_ledger'
  ] loop
    if to_regclass(format('public.%I', relation_name)) is not null then
      execute format('drop policy if exists studio_owned_site_only on public.%I', relation_name);
      execute format(
        'create policy studio_owned_site_only on public.%1$I as restrictive for all to authenticated
         using (site_id is null or exists (
           select 1 from public.studio_sites s where s.id = %1$I.site_id and s.user_id = (select auth.uid())
         ))
         with check (site_id is null or exists (
           select 1 from public.studio_sites s where s.id = %1$I.site_id and s.user_id = (select auth.uid())
         ))', relation_name
      );
    end if;
  end loop;
end;
$$;

grant delete on public.writer_cloud_projects to authenticated;

create table if not exists public.studio_private_documents (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('builder_site', 'builder_index', 'composable_site', 'social_draft')),
  document_id text not null check (char_length(document_id) between 1 and 350),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 4000000),
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, document_id)
);

alter table public.studio_private_documents enable row level security;
revoke all on public.studio_private_documents from public, anon, authenticated;
grant select, insert, update, delete on public.studio_private_documents to authenticated;
drop policy if exists studio_private_documents_owner on public.studio_private_documents;
create policy studio_private_documents_owner on public.studio_private_documents
  for all to authenticated
  using (user_id = (select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true')
  with check (user_id = (select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true');

-- PostgREST uses a column-based conflict target for normalized slugs.
create unique index if not exists builder_site_posts_site_normalized_slug_idx
  on public.builder_site_posts (site_id, slug);

do $$
begin
  if to_regprocedure('public.consume_studio_entitlement(text,integer)') is not null then
    revoke execute on function public.consume_studio_entitlement(text,integer) from public, anon, authenticated;
    grant execute on function public.consume_studio_entitlement(text,integer) to service_role;
  end if;
  if to_regprocedure('public.debit_composable_ai_credits(uuid,text,text,text,integer,integer,text,jsonb)') is not null then
    revoke execute on function public.debit_composable_ai_credits(uuid,text,text,text,integer,integer,text,jsonb) from public, anon, authenticated;
    grant execute on function public.debit_composable_ai_credits(uuid,text,text,text,integer,integer,text,jsonb) to service_role;
  end if;
end;
$$;
