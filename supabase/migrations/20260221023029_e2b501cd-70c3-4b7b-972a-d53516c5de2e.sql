
-- Create course_modules table
CREATE TABLE public.course_modules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  cover_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add module_id to lessons (nullable for backward compat)
ALTER TABLE public.lessons ADD COLUMN module_id UUID REFERENCES public.course_modules(id) ON DELETE SET NULL;

-- Enable RLS
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;

-- Creators can manage modules of their courses
CREATE POLICY "Creators can manage modules of their courses"
ON public.course_modules
FOR ALL
USING (EXISTS (
  SELECT 1 FROM public.courses
  WHERE courses.id = course_modules.course_id
  AND courses.creator_id = auth.uid()
));

-- Authenticated users can view modules of published courses
CREATE POLICY "View modules of published courses"
ON public.course_modules
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.courses
  WHERE courses.id = course_modules.course_id
  AND courses.status = 'published'
));

-- Super admins can manage all modules
CREATE POLICY "Super admins can manage all modules"
ON public.course_modules
FOR ALL
USING (has_role(auth.uid(), 'super_admin'::app_role));

-- Update trigger
CREATE TRIGGER update_course_modules_updated_at
BEFORE UPDATE ON public.course_modules
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Index for performance
CREATE INDEX idx_course_modules_course_id ON public.course_modules(course_id);
CREATE INDEX idx_lessons_module_id ON public.lessons(module_id);
