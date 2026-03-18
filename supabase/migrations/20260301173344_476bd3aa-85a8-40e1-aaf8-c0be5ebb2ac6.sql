
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS objectives text[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS requirements text[] DEFAULT '{}'::text[];
