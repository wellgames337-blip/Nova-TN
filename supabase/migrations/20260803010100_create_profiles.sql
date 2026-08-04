-- 20260803010100_create_profiles.sql
-- Migration: create a public profiles table, one row per auth.users row,
-- auto-created on signup via trigger. This is the standard Supabase pattern
-- for user-editable profile data (auth.users itself is not directly editable
-- by clients and shouldn't be queried from the frontend).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Enable Row Level Security
alter table public.profiles enable row level security;

-- Display names are shown alongside posts/services, so profiles are
-- publicly readable; only the owner can write to their own row.
create policy "public read" on public.profiles for select using (true);

create policy "owner insert" on public.profiles
  for insert with check (auth.uid() = id);

create policy "owner update" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create trigger update_profiles_updated_at before update on public.profiles
for each row execute function public.update_updated_at_column();

-- Auto-create a profile row whenever a new user signs up (email/password,
-- magic link, or Google OAuth all go through auth.users the same way).
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for any users who signed up before this migration existed.
insert into public.profiles (id, display_name)
select id, coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', split_part(email, '@', 1))
from auth.users
on conflict (id) do nothing;
