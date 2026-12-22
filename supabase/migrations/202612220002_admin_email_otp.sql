-- Admin dashboard access requires the emailed verification code after password sign-in.
-- The code is the reauthentication OTP, which the default email template already includes.

create table if not exists public.admin_email_verifications (
  session_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  verified_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists public.admin_email_code_attempts (
  session_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  sent_at timestamptz,
  attempts integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.admin_email_verifications enable row level security;
alter table public.admin_email_code_attempts enable row level security;

create or replace function public.is_admin_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

create or replace function public.admin_session_verified()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_email_verifications
    where user_id = auth.uid()
      and session_id = nullif(auth.jwt() ->> 'session_id', '')::uuid
      and expires_at > now()
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin_member() and public.admin_session_verified();
$$;

create or replace function public.current_user_is_admin_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin_member();
$$;

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin();
$$;

create or replace function public.verify_admin_email_code(
  p_user_id uuid,
  p_session_id uuid,
  p_code text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_token text;
  v_sent_at timestamptz;
  v_attempts integer;
  v_hash text;
begin
  if p_user_id is null or p_session_id is null or p_code is null or p_code !~ '^[0-9]{6,8}$' then
    return false;
  end if;

  if not exists (select 1 from public.admins where user_id = p_user_id) then
    return false;
  end if;

  select email, reauthentication_token, reauthentication_sent_at
    into v_email, v_token, v_sent_at
  from auth.users
  where id = p_user_id;

  if v_email is null or v_token is null or v_sent_at is null then
    return false;
  end if;

  if v_sent_at < now() - interval '1 hour' then
    return false;
  end if;

  insert into public.admin_email_code_attempts (session_id, user_id, sent_at, attempts)
  values (p_session_id, p_user_id, v_sent_at, 0)
  on conflict (session_id) do update
    set attempts = case
      when public.admin_email_code_attempts.sent_at is distinct from excluded.sent_at then 0
      else public.admin_email_code_attempts.attempts
    end,
    sent_at = excluded.sent_at,
    user_id = excluded.user_id,
    updated_at = now();

  select attempts into v_attempts
  from public.admin_email_code_attempts
  where session_id = p_session_id;

  if v_attempts >= 5 then
    return false;
  end if;

  v_hash := encode(extensions.digest(v_email || p_code, 'sha224'), 'hex');

  if v_hash <> v_token then
    update public.admin_email_code_attempts
      set attempts = attempts + 1,
          updated_at = now()
    where session_id = p_session_id;
    return false;
  end if;

  insert into public.admin_email_verifications (session_id, user_id, verified_at, expires_at)
  values (p_session_id, p_user_id, now(), now() + interval '12 hours')
  on conflict (session_id) do update
    set user_id = excluded.user_id,
        verified_at = excluded.verified_at,
        expires_at = excluded.expires_at;

  update auth.users
    set reauthentication_token = '',
        reauthentication_sent_at = null
  where id = p_user_id;

  delete from public.admin_email_code_attempts where session_id = p_session_id;
  return true;
end;
$$;

revoke all on function public.is_admin_member() from public;
revoke all on function public.admin_session_verified() from public;
revoke all on function public.current_user_is_admin_member() from public;
revoke all on function public.verify_admin_email_code(uuid, uuid, text) from public;
grant execute on function public.current_user_is_admin_member() to authenticated;
grant execute on function public.current_user_is_admin() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.verify_admin_email_code(uuid, uuid, text) to service_role;
