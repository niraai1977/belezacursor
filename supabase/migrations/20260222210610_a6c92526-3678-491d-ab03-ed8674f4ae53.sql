
-- Track course views for Top 10 ranking
CREATE TABLE public.course_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id UUID,
  viewed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  duration_seconds INTEGER DEFAULT 0
);

-- Index for fast aggregation
CREATE INDEX idx_course_views_course_id ON public.course_views(course_id);
CREATE INDEX idx_course_views_viewed_at ON public.course_views(viewed_at);

-- Enable RLS
ALTER TABLE public.course_views ENABLE ROW LEVEL SECURITY;

-- Anyone can insert a view (even anonymous via landing page)
CREATE POLICY "Anyone can record a course view"
ON public.course_views FOR INSERT
WITH CHECK (true);

-- Public can read aggregate views (needed for Top 10)
CREATE POLICY "Public can read course views"
ON public.course_views FOR SELECT
USING (true);

-- Add preview_url to courses for short preview clips
ALTER TABLE public.courses ADD COLUMN preview_url TEXT;

-- Add a view to easily get top courses
CREATE OR REPLACE VIEW public.top_courses AS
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
