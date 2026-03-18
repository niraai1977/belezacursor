DROP VIEW IF EXISTS public.public_creator_profiles;
CREATE VIEW public.public_creator_profiles AS
SELECT
  id,
  user_id,
  full_name,
  bio,
  specialties,
  experience_years,
  experience_description,
  instagram_url,
  youtube_url,
  website_url,
  portfolio_urls,
  certifications,
  is_verified,
  created_at
FROM creator_profiles;

NOTIFY pgrst, 'reload schema';