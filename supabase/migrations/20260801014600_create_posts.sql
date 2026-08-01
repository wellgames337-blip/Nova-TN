-- 20260801014600_create_posts.sql
-- Migration: create posts table with RLS and policies

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  title text not null,
  content text not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Indexes for performance
create index posts_user_id_idx on public.posts(user_id);
create index posts_created_at_idx on public.posts(created_at);

-- Enable Row Level Security
alter table public.posts enable row level security;

-- Public read policy (anyone can SELECT)
create policy "public read" on public.posts for select using (true);

-- Authenticated insert policy
create policy "authenticated insert" on public.posts for insert with check (auth.role() = 'authenticated');

-- Owner can update/delete own posts
create policy "owner update" on public.posts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner delete" on public.posts for delete using (auth.uid() = user_id);

-- Trigger to update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

create trigger update_posts_updated_at before update on public.posts
for each row execute function public.update_updated_at_column();
