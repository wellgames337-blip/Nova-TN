-- backend/migrations/001_init.sql
-- Enable PostGIS for geo queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Users table is managed by Supabase Auth (auth.users). We'll create a profile table.
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id),
    full_name text,
    avatar_url text,
    phone text,
    locale text DEFAULT 'en',
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- Services directory
CREATE TABLE IF NOT EXISTS public.service_categories (
    id serial PRIMARY KEY,
    name text NOT NULL,
    icon text
);

CREATE TABLE IF NOT EXISTS public.services (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    category_id int REFERENCES service_categories(id),
    name text NOT NULL,
    description text,
    address text,
    location geography(Point, 4326),
    contact text,
    rating numeric(2,1) DEFAULT 0,
    created_at timestamp with time zone DEFAULT now()
);

-- Community posts
CREATE TABLE IF NOT EXISTS public.posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    content text NOT NULL,
    image_url text,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.comments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
    author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.likes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now()
);

-- Lost & Found
CREATE TABLE IF NOT EXISTS public.lost_found (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    image_url text,
    location geography(Point, 4326),
    contact text,
    created_at timestamp with time zone DEFAULT now()
);

-- Marketplace items
CREATE TABLE IF NOT EXISTS public.marketplace_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    image_url text,
    location geography(Point, 4326),
    created_at timestamp with time zone DEFAULT now()
);

-- Admin audit log (simple)
CREATE TABLE IF NOT EXISTS public.admin_audit (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id uuid REFERENCES auth.users(id),
    action text NOT NULL,
    target_table text,
    target_id uuid,
    timestamp timestamp with time zone DEFAULT now()
);

-- RLS policies (basic, to be expanded later)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow read for all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow write for owner" ON public.profiles FOR INSERT, UPDATE, DELETE USING (auth.uid() = id);

-- Similar RLS for other tables (example for posts)
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Posts select" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Posts insert" ON public.posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Posts update/delete" ON public.posts FOR UPDATE, DELETE USING (auth.uid() = author_id);

-- Add indexes for geo queries
CREATE INDEX IF NOT EXISTS services_location_idx ON public.services USING GIST (location);
CREATE INDEX IF NOT EXISTS lost_found_location_idx ON public.lost_found USING GIST (location);
CREATE INDEX IF NOT EXISTS marketplace_location_idx ON public.marketplace_items USING GIST (location);
