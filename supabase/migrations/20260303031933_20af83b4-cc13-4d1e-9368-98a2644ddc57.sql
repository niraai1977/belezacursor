-- Allow public read access to active tenants for Realtime subscriptions
-- This data is already publicly exposed via the public-tenant-branding edge function
CREATE POLICY "Public can view active tenants"
ON public.tenants
FOR SELECT
USING (status = 'active');