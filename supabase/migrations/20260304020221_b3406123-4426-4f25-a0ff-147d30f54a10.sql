CREATE OR REPLACE VIEW public.public_creator_profiles
WITH (security_invoker=on) AS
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