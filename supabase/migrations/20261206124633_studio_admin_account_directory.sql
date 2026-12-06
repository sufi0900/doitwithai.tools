begin;

create table if not exists studio_admin_private.account_directory_key (
  slot boolean primary key default true check (slot),
  digest bytea not null check (octet_length(digest) = 32)
);
alter table studio_admin_private.account_directory_key enable row level security;
revoke all on studio_admin_private.account_directory_key from public, anon, authenticated, service_role;

create or replace function studio_admin_private.account_directory_v1(p_page integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  request_key text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-studio-admin-directory-key';
  result jsonb;
begin
  if auth.uid() is not null or request_key is null or request_key !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from studio_admin_private.account_directory_key as credential
    where credential.slot and credential.digest = sha256(convert_to(request_key, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Studio Admin directory access denied';
  end if;

  if p_page is null or p_page not between 1 and 1000000 then
    raise invalid_parameter_value using message = 'Invalid directory page';
  end if;

  with page as materialized (
    select u.id, u.email, u.email_confirmed_at, u.created_at, u.last_sign_in_at,
           left(coalesce(
             case when jsonb_typeof(u.raw_user_meta_data -> 'full_name') = 'string'
               then nullif(btrim(u.raw_user_meta_data ->> 'full_name'), '') end,
             case when jsonb_typeof(u.raw_user_meta_data -> 'name') = 'string'
               then nullif(btrim(u.raw_user_meta_data ->> 'name'), '') end
           ), 160) as display_name
    from auth.users as u
    where u.deleted_at is null and u.is_anonymous is not true and u.last_sign_in_at is not null
    order by u.last_sign_in_at desc, u.id desc
    offset ((p_page - 1) * 25)
    limit 26
  ), display_rows as (
    select p.*, (
      select coalesce(jsonb_agg(distinct i.provider order by i.provider), '[]'::jsonb)
      from auth.identities as i
      where i.user_id = p.id
    ) as providers
    from page as p
    order by p.last_sign_in_at desc, p.id desc
    limit 25
  )
  select jsonb_build_object(
    'hasMore', (select count(*) > 25 from page),
    'accounts', coalesce(jsonb_agg(jsonb_build_object(
      'id', d.id,
      'name', d.display_name,
      'email', d.email,
      'emailVerified', d.email_confirmed_at is not null,
      'providers', d.providers,
      'createdAt', d.created_at,
      'lastSignedInAt', d.last_sign_in_at
    ) order by d.last_sign_in_at desc, d.id desc), '[]'::jsonb)
  )
    into result
    from display_rows as d;
  return result;
end;
$$;
revoke execute on function studio_admin_private.account_directory_v1(integer) from public, anon, authenticated, service_role;
grant execute on function studio_admin_private.account_directory_v1(integer) to anon;

create or replace function public.studio_admin_account_directory_v1(p_page integer)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select studio_admin_private.account_directory_v1(p_page); $$;
revoke execute on function public.studio_admin_account_directory_v1(integer) from public, anon, authenticated, service_role;
grant execute on function public.studio_admin_account_directory_v1(integer) to anon;

commit;
