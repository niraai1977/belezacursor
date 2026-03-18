DROP POLICY IF EXISTS "Global admins can manage docs" ON public.platform_docs;

CREATE POLICY "Global admins can manage docs"
ON public.platform_docs
FOR ALL
TO authenticated
USING (public.is_global_admin(auth.uid()))
WITH CHECK (public.is_global_admin(auth.uid()));