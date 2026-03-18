
DROP VIEW IF EXISTS public.course_avg_ratings;
CREATE VIEW public.course_avg_ratings WITH (security_invoker = true) AS
SELECT 
  c.id as course_id,
  COALESCE(AVG(lr.rating), 0) as avg_rating,
  COUNT(lr.id) as total_ratings
FROM courses c
LEFT JOIN lessons l ON l.course_id = c.id
LEFT JOIN lesson_ratings lr ON lr.lesson_id = l.id
WHERE c.status = 'published'
GROUP BY c.id;
