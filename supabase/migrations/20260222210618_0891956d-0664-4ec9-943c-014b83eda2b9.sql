
-- Fix: Change view to SECURITY INVOKER (default safe behavior)
DROP VIEW IF EXISTS public.top_courses;
CREATE VIEW public.top_courses WITH (security_invoker = true) AS
SELECT 
  c.id,
  c.title,
  c.category,
  c.level,
  c.price,
  c.cover_url,
  c.creator_id,
  c.description,
  c.preview_url,
  COUNT(cv.id) as view_count
FROM public.courses c
LEFT JOIN public.course_views cv ON cv.course_id = c.id
WHERE c.status = 'published'
GROUP BY c.id
ORDER BY view_count DESC
LIMIT 10;
