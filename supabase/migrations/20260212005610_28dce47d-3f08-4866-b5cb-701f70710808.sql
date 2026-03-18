
-- ═══════════════════════════════════════════════
-- COURSES TABLE
-- ═══════════════════════════════════════════════
CREATE TABLE public.courses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL,
  tenant_id UUID REFERENCES public.tenants(id),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  level TEXT NOT NULL,
  price NUMERIC(10,2) DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  cover_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'review', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Creators can view their own courses"
  ON public.courses FOR SELECT
  USING (creator_id = auth.uid());

CREATE POLICY "Creators can insert their own courses"
  ON public.courses FOR INSERT
  WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Creators can update their own courses"
  ON public.courses FOR UPDATE
  USING (creator_id = auth.uid());

CREATE POLICY "Creators can delete their own courses"
  ON public.courses FOR DELETE
  USING (creator_id = auth.uid());

CREATE POLICY "Published courses are viewable by authenticated users"
  ON public.courses FOR SELECT TO authenticated
  USING (status = 'published');

CREATE POLICY "Super admins can manage all courses"
  ON public.courses FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'));

CREATE TRIGGER update_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ═══════════════════════════════════════════════
-- LESSONS TABLE
-- ═══════════════════════════════════════════════
CREATE TABLE public.lessons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  video_size BIGINT DEFAULT 0,
  video_filename TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  duration_seconds INT DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'uploading', 'processing', 'ready', 'error')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Creators can manage lessons of their courses"
  ON public.lessons FOR ALL
  USING (EXISTS (SELECT 1 FROM public.courses WHERE courses.id = lessons.course_id AND courses.creator_id = auth.uid()));

CREATE POLICY "Authenticated users can view lessons of published courses"
  ON public.lessons FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.courses WHERE courses.id = lessons.course_id AND courses.status = 'published'));

CREATE POLICY "Super admins can manage all lessons"
  ON public.lessons FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'));

CREATE TRIGGER update_lessons_updated_at
  BEFORE UPDATE ON public.lessons
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ═══════════════════════════════════════════════
-- EVENTS TABLE (Lives, Q&As, Workshops)
-- ═══════════════════════════════════════════════
CREATE TABLE public.events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL,
  tenant_id UUID REFERENCES public.tenants(id),
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL CHECK (event_type IN ('live', 'qa', 'workshop', 'masterclass')),
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INT DEFAULT 60,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'completed', 'cancelled')),
  max_attendees INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Creators can manage their own events"
  ON public.events FOR ALL
  USING (creator_id = auth.uid());

CREATE POLICY "Authenticated users can view scheduled/live events"
  ON public.events FOR SELECT TO authenticated
  USING (status IN ('scheduled', 'live'));

CREATE POLICY "Super admins can manage all events"
  ON public.events FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'));

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ═══════════════════════════════════════════════
-- EVENT REGISTRATIONS TABLE
-- ═══════════════════════════════════════════════
CREATE TABLE public.event_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(event_id, user_id)
);

ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own registrations"
  ON public.event_registrations FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can register for events"
  ON public.event_registrations FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can cancel their registrations"
  ON public.event_registrations FOR DELETE
  USING (user_id = auth.uid());

CREATE POLICY "Creators can view registrations for their events"
  ON public.event_registrations FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.events WHERE events.id = event_registrations.event_id AND events.creator_id = auth.uid()));

CREATE POLICY "Super admins can manage all registrations"
  ON public.event_registrations FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'));

-- ═══════════════════════════════════════════════
-- STORAGE BUCKETS
-- ═══════════════════════════════════════════════
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('course-assets', 'course-assets', true, 214748364800);

-- Cover images: anyone authenticated can view, creators can upload
CREATE POLICY "Anyone can view course assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'course-assets');

CREATE POLICY "Authenticated users can upload course assets"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'course-assets');

CREATE POLICY "Users can update their own course assets"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'course-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own course assets"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'course-assets' AND auth.uid()::text = (storage.foldername(name))[1]);
