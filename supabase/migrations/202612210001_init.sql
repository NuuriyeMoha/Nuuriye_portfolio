-- Portfolio schema, RLS, storage, and admin authorization.
-- Apply in the Supabase SQL editor or with the Supabase CLI.

create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null default '',
  headline text,
  bio text,
  location text,
  email_public text,
  avatar_path text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_name_len check (char_length(full_name) <= 120),
  constraint profiles_headline_len check (headline is null or char_length(headline) <= 180),
  constraint profiles_bio_len check (bio is null or char_length(bio) <= 4000),
  constraint profiles_email_len check (email_public is null or char_length(email_public) <= 120)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text,
  description text,
  cover_path text,
  tech_stack text[] not null default '{}',
  category text,
  live_url text,
  github_url text,
  featured boolean not null default false,
  status text not null default 'draft',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_status_check check (status in ('draft', 'published')),
  constraint projects_title_len check (char_length(title) between 1 and 140),
  constraint projects_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint projects_summary_len check (summary is null or char_length(summary) <= 400),
  constraint projects_description_len check (description is null or char_length(description) <= 8000)
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  sort_order integer not null default 0,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint skills_category_check check (category in ('frontend', 'backend', 'database', 'other')),
  constraint skills_name_len check (char_length(name) between 1 and 80),
  constraint skills_name_unique unique (name, category)
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  title text not null,
  organization text,
  location text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  description text,
  is_public boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experiences_kind_check check (kind in ('professional', 'internship', 'freelance', 'achievement')),
  constraint experiences_title_len check (char_length(title) between 1 and 140),
  constraint experiences_dates check (end_date is null or start_date is null or end_date >= start_date)
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text,
  field text,
  start_date date,
  end_date date,
  description text,
  certificate_path text,
  is_public boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint education_institution_len check (char_length(institution) between 1 and 160),
  constraint education_dates check (end_date is null or start_date is null or end_date >= start_date)
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  url text not null,
  sort_order integer not null default 0,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint social_label_len check (char_length(label) between 1 and 40),
  constraint social_url_check check (url ~ '^https?://')
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new',
  ip_hash text,
  content_hash text,
  flagged boolean not null default false,
  flag_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contact_status_check check (status in ('new', 'read', 'archived')),
  constraint contact_name_len check (char_length(name) between 2 and 80),
  constraint contact_email_len check (char_length(email) between 5 and 120),
  constraint contact_subject_len check (char_length(subject) between 3 and 140),
  constraint contact_message_len check (char_length(message) between 20 and 4000)
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint site_settings_key_len check (char_length(key) between 1 and 80)
);

create table if not exists public.rate_limits (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rate_limits_bucket_unique unique (bucket)
);

create index if not exists projects_status_idx on public.projects (status, featured, sort_order);
create index if not exists skills_public_idx on public.skills (is_public, category, sort_order);
create index if not exists experiences_public_idx on public.experiences (is_public, sort_order);
create index if not exists education_public_idx on public.education (is_public, sort_order);
create index if not exists contact_messages_status_idx on public.contact_messages (status, created_at desc);
create index if not exists contact_messages_hash_idx on public.contact_messages (content_hash, created_at desc);
create index if not exists contact_messages_ip_idx on public.contact_messages (ip_hash, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles', 'projects', 'skills', 'experiences', 'education',
    'social_links', 'contact_messages', 'site_settings', 'rate_limits'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', table_name);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute procedure public.set_updated_at()',
      table_name
    );
  end loop;
end;
$$;

create or replace function public.is_admin()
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

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin();
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.current_user_is_admin() from public;
grant execute on function public.current_user_is_admin() to authenticated;
grant execute on function public.is_admin() to authenticated;

alter table public.admins enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.experiences enable row level security;
alter table public.education enable row level security;
alter table public.social_links enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;
alter table public.rate_limits enable row level security;

-- Admins table: no client policies. Membership is granted only with the service role.

create policy profiles_public_read on public.profiles
  for select to anon, authenticated
  using (is_public = true or public.is_admin());

create policy profiles_admin_write on public.profiles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy projects_public_read on public.projects
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());

create policy projects_admin_write on public.projects
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy skills_public_read on public.skills
  for select to anon, authenticated
  using (is_public = true or public.is_admin());

create policy skills_admin_write on public.skills
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy experiences_public_read on public.experiences
  for select to anon, authenticated
  using (is_public = true or public.is_admin());

create policy experiences_admin_write on public.experiences
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy education_public_read on public.education
  for select to anon, authenticated
  using (is_public = true or public.is_admin());

create policy education_admin_write on public.education
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy social_public_read on public.social_links
  for select to anon, authenticated
  using (is_public = true or public.is_admin());

create policy social_admin_write on public.social_links
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy settings_public_read on public.site_settings
  for select to anon, authenticated
  using (is_public = true or public.is_admin());

create policy settings_admin_write on public.site_settings
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy messages_admin_read on public.contact_messages
  for select to authenticated
  using (public.is_admin());

create policy messages_admin_update on public.contact_messages
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy messages_admin_delete on public.contact_messages
  for delete to authenticated
  using (public.is_admin());

-- No insert policy for contact_messages. The Edge Function inserts with the service role.
-- rate_limits has no client policies.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-images', 'profile-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('project-images', 'project-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('certificates', 'certificates', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy storage_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('profile-images', 'project-images', 'certificates'));

create policy storage_admin_insert on storage.objects
  for insert to authenticated
  with check (
    public.is_admin()
    and bucket_id in ('profile-images', 'project-images', 'certificates')
  );

create policy storage_admin_update on storage.objects
  for update to authenticated
  using (public.is_admin() and bucket_id in ('profile-images', 'project-images', 'certificates'))
  with check (public.is_admin() and bucket_id in ('profile-images', 'project-images', 'certificates'));

create policy storage_admin_delete on storage.objects
  for delete to authenticated
  using (public.is_admin() and bucket_id in ('profile-images', 'project-images', 'certificates'));
