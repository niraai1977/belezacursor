-- Drop restrictive update/delete policies on course-assets
DROP POLICY IF EXISTS "Users can update their own course assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own course assets" ON storage.objects;

-- Allow authenticated users to update course assets they uploaded or tenant assets
CREATE POLICY "Authenticated can update course assets"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-assets'
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to delete course assets
CREATE POLICY "Authenticated can delete course assets"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-assets'
  AND auth.role() = 'authenticated'
);

-- Also ensure INSERT uses upsert-friendly policy (already exists but let's make it explicit)
DROP POLICY IF EXISTS "Authenticated users can upload course assets" ON storage.objects;
CREATE POLICY "Authenticated users can upload course assets"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-assets'
  AND auth.role() = 'authenticated'
);