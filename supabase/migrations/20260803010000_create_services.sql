-- 20260803010000_create_services.sql
-- Migration: create services table with RLS and policies.
-- This table was missing entirely — supabase/functions/services/index.ts
-- has been querying a table that never existed in migrations.

create table public.services (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  name text not null,
  description text,
  price numeric(10, 2),
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Indexes for performance
create index services_owner_id_idx on public.services(owner_id);
create index services_created_at_idx on public.services(created_at);

-- Enable Row Level Security
alter table public.services enable row level security;

-- Public read policy (anyone can browse services, signed in or not)
create policy "public read" on public.services for select using (true);

-- Authenticated insert policy — owner_id must match the caller's JWT
create policy "authenticated insert" on public.services
  for insert with check (auth.uid() = owner_id);

-- Owner can update/delete their own listings
create policy "owner update" on public.services
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "owner delete" on public.services
  for delete using (auth.uid() = owner_id);

-- Reuses the update_updated_at_column() function created in
-- 20260801014600_create_posts.sql (same Postgres schema, function already exists).
create trigger update_services_updated_at before update on public.services
for each row execute function public.update_updated_at_column();
