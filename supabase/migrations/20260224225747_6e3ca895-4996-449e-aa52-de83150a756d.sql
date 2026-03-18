DROP POLICY IF EXISTS "Authenticated users can read docs" ON public.platform_docs;

CREATE POLICY "Authenticated users can read docs"
ON public.platform_docs
FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);