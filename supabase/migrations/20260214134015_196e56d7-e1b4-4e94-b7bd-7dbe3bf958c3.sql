
-- =============================================
-- FIX: Convert all RESTRICTIVE policies to PERMISSIVE
-- =============================================

-- ===== COURSES =====
DROP POLICY IF EXISTS "Creators can delete their own courses" ON public.courses;
DROP POLICY IF EXISTS "Creators can insert their own courses" ON public.courses;
DROP POLICY IF EXISTS "Creators can update their own courses" ON public.courses;
DROP POLICY IF EXISTS "Creators can view their own courses" ON public.courses;
DROP POLICY IF EXISTS "Published courses are viewable by authenticated users" ON public.courses;
DROP POLICY IF EXISTS "Super admins can manage all courses" ON public.courses;

CREATE POLICY "Creators can view their own courses"
  ON public.courses FOR SELECT
  USING (creator_id = auth.uid());

CREATE POLICY "Published courses are viewable by authenticated users"
  ON public.courses FOR SELECT
  USING (status = 'published');

CREATE POLICY "Creators can insert their own courses"
  ON public.courses FOR INSERT
  WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Creators can update their own courses"
  ON public.courses FOR UPDATE
  USING (creator_id = auth.uid());

CREATE POLICY "Creators can delete their own courses"
  ON public.courses FOR DELETE
  USING (creator_id = auth.uid());

CREATE POLICY "Super admins can manage all courses"
  ON public.courses FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role));

-- ===== LESSONS =====
DROP POLICY IF EXISTS "Authenticated users can view lessons of published courses" ON public.lessons;
DROP POLICY IF EXISTS "Creators can manage lessons of their courses" ON public.lessons;
DROP POLICY IF EXISTS "Super admins can manage all lessons" ON public.lessons;

CREATE POLICY "Authenticated users can view lessons of published courses"
  ON public.lessons FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM courses WHERE courses.id = lessons.course_id AND courses.status = 'published'
  ));

CREATE POLICY "Creators can manage lessons of their courses"
  ON public.lessons FOR ALL
  USING (EXISTS (
    SELECT 1 FROM courses WHERE courses.id = lessons.course_id AND courses.creator_id = auth.uid()
  ));

CREATE POLICY "Super admins can manage all lessons"
  ON public.lessons FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role));

-- ===== EVENTS =====
DROP POLICY IF EXISTS "Authenticated users can view scheduled/live events" ON public.events;
DROP POLICY IF EXISTS "Creators can manage their own events" ON public.events;
DROP POLICY IF EXISTS "Super admins can manage all events" ON public.events;

CREATE POLICY "Authenticated users can view scheduled/live events"
  ON public.events FOR SELECT
  USING (status = ANY (ARRAY['scheduled', 'live']));

CREATE POLICY "Creators can manage their own events"
  ON public.events FOR ALL
  USING (creator_id = auth.uid());

CREATE POLICY "Super admins can manage all events"
  ON public.events FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role));

-- ===== EVENT_REGISTRATIONS =====
DROP POLICY IF EXISTS "Creators can view registrations for their events" ON public.event_registrations;
DROP POLICY IF EXISTS "Super admins can manage all registrations" ON public.event_registrations;
DROP POLICY IF EXISTS "Users can cancel their registrations" ON public.event_registrations;
DROP POLICY IF EXISTS "Users can register for events" ON public.event_registrations;
DROP POLICY IF EXISTS "Users can view their own registrations" ON public.event_registrations;

CREATE POLICY "Users can view their own registrations"
  ON public.event_registrations FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Creators can view registrations for their events"
  ON public.event_registrations FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM events WHERE events.id = event_registrations.event_id AND events.creator_id = auth.uid()
  ));

CREATE POLICY "Users can register for events"
  ON public.event_registrations FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can cancel their registrations"
  ON public.event_registrations FOR DELETE
  USING (user_id = auth.uid());

CREATE POLICY "Super admins can manage all registrations"
  ON public.event_registrations FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role));
