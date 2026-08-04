-- Create lost_items table
create table public.lost_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  title text not null,
  description text not null,
  image_url text,
  status text check (status in ('lost')) not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Create found_items table
create table public.found_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  title text not null,
  description text not null,
  image_url text,
  status text check (status in ('found')) not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes for efficient queries
create index on public.lost_items (user_id);
create index on public.lost_items (status, created_at);
create index on public.found_items (user_id);
create index on public.found_items (status, created_at);

-- Trigger to update updated_at column (reuse existing trigger function)
-- --------------------------------------------------------------
-- Helper function to automatically update the `updated_at` column
-- --------------------------------------------------------------
create or replace function public.update_timestamp()
returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql security definer;

create trigger set_updated_at before update on public.lost_items
for each row execute procedure public.update_timestamp();

create trigger set_updated_at before update on public.found_items
for each row execute procedure public.update_timestamp();

-- Enable Row Level Security
alter table public.lost_items enable row level security;
alter table public.found_items enable row level security;

-- Public read policies
create policy "public read lost" on public.lost_items for select using (true);
create policy "public read found" on public.found_items for select using (true);

-- Authenticated insert policies (user_id must match JWT uid)
create policy "auth insert lost" on public.lost_items for insert with check (auth.uid() = user_id);
create policy "auth insert found" on public.found_items for insert with check (auth.uid() = user_id);

-- Owner update policies
create policy "owner update lost" on public.lost_items for update using (auth.uid() = user_id);
create policy "owner update found" on public.found_items for update using (auth.uid() = user_id);

-- Owner delete policies
create policy "owner delete lost" on public.lost_items for delete using (auth.uid() = user_id);
create policy "owner delete found" on public.found_items for delete using (auth.uid() = user_id);
