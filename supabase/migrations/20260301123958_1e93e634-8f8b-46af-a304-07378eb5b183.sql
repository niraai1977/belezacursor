-- Create a dedicated bucket for large media uploads (images and videos up to 50GB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media-uploads',
  'media-uploads',
  true,
  53687091200,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = 53687091200,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];

-- Update course-assets bucket to support larger files too
UPDATE storage.buckets
SET file_size_limit = 53687091200
WHERE id = 'course-assets';

-- RLS policies for media-uploads bucket
CREATE POLICY "Authenticated users can upload media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'media-uploads');

CREATE POLICY "Anyone can view public media"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'media-uploads');

CREATE POLICY "Users can update their own uploads"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'media-uploads' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete their own uploads"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'media-uploads' AND (storage.foldername(name))[1] = auth.uid()::text);