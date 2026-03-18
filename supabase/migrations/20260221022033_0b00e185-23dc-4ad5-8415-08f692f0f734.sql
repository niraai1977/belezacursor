
-- Table for mentor availability slots (weekly schedule)
CREATE TABLE public.mentor_availability (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.mentor_availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Mentors can manage their own availability"
ON public.mentor_availability FOR ALL
USING (mentor_id = auth.uid())
WITH CHECK (mentor_id = auth.uid());

CREATE POLICY "Public can view active availability"
ON public.mentor_availability FOR SELECT
USING (is_active = true);

-- Table for mentorship offerings (services mentors offer)
CREATE TABLE public.mentorships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  price NUMERIC NOT NULL DEFAULT 0,
  cover_url TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  max_students INTEGER DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.mentorships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Mentors can manage their own mentorships"
ON public.mentorships FOR ALL
USING (mentor_id = auth.uid())
WITH CHECK (mentor_id = auth.uid());

CREATE POLICY "Public can view active mentorships"
ON public.mentorships FOR SELECT
USING (status = 'active');

CREATE POLICY "Authenticated can view active mentorships"
ON public.mentorships FOR SELECT
USING (status = 'active');

-- Trigger for updated_at
CREATE TRIGGER update_mentorships_updated_at
BEFORE UPDATE ON public.mentorships
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
