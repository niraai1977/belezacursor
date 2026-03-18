
-- Allow admins to view ALL creator profiles (including unverified)
CREATE POLICY "Admins can view all creator profiles"
ON public.creator_profiles FOR SELECT
TO authenticated
USING (is_global_admin(auth.uid()));

-- Allow admins to update all creator profiles (approve/reject)
CREATE POLICY "Admins can update all creator profiles"
ON public.creator_profiles FOR UPDATE
TO authenticated
USING (is_global_admin(auth.uid()))
WITH CHECK (is_global_admin(auth.uid()));

-- Allow admins to delete creator profiles (reject)
CREATE POLICY "Admins can delete creator profiles"
ON public.creator_profiles FOR DELETE
TO authenticated
USING (is_global_admin(auth.uid()));

-- Allow admins to view ALL company profiles (including unverified)
CREATE POLICY "Admins can view all company profiles"
ON public.company_profiles FOR SELECT
TO authenticated
USING (is_global_admin(auth.uid()));

-- Allow admins to update all company profiles (verify/unverify)
CREATE POLICY "Admins can update all company profiles"
ON public.company_profiles FOR UPDATE
TO authenticated
USING (is_global_admin(auth.uid()))
WITH CHECK (is_global_admin(auth.uid()));
