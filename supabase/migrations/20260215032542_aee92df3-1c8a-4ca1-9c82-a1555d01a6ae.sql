
-- Allow anonymous/public access to published courses (for Landing Page)
CREATE POLICY "Public can view published courses"
ON public.courses
FOR SELECT
USING (status = 'published'::text);

-- Allow anonymous/public access to scheduled/live events (for Landing Page)
CREATE POLICY "Public can view upcoming events"
ON public.events
FOR SELECT
USING (status = ANY (ARRAY['scheduled'::text, 'live'::text]));
