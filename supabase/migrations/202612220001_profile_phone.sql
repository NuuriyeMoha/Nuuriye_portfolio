alter table public.profiles
  add column if not exists phone text;

alter table public.profiles
  drop constraint if exists profiles_phone_len;

alter table public.profiles
  add constraint profiles_phone_len check (phone is null or char_length(phone) <= 40);
