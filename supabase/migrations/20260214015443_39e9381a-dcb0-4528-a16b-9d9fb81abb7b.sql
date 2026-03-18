ALTER TABLE public.courses
ADD COLUMN published_at timestamptz DEFAULT NULL;

-- Backfill published_at for already published courses
UPDATE public.courses
SET published_at = created_at
WHERE status = 'published' AND published_at IS NULL;