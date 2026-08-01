-- backend/migrations/002_services_rls.sql

-- Enable RLS for services table
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- Anyone can read services (public browsing)
CREATE POLICY "services_select" ON public.services FOR SELECT USING (true);

-- Only authenticated owners can insert services
CREATE POLICY "services_insert" ON public.services FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Only owners can update/delete their own services
CREATE POLICY "services_update_delete" ON public.services FOR UPDATE, DELETE USING (auth.uid() = owner_id);
