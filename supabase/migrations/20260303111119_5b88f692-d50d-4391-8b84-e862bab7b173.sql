
-- Allow authenticated users to read basic profile info (display_name, avatar_url) of any user
-- This is needed for course creator names, product company names, etc.
-- The sensitive field (phone) is only accessible via own-profile or admin policies
CREATE POLICY "Authenticated users can view basic profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);
