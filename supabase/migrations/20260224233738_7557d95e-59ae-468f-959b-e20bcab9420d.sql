
-- Lesson ratings (star reviews by subscribers)
CREATE TABLE public.lesson_ratings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(lesson_id, user_id)
);

ALTER TABLE public.lesson_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view ratings of published course lessons"
ON public.lesson_ratings FOR SELECT
USING (EXISTS (
  SELECT 1 FROM lessons l
  JOIN courses c ON c.id = l.course_id
  WHERE l.id = lesson_ratings.lesson_id AND c.status = 'published'
));

CREATE POLICY "Enrolled users can rate lessons"
ON public.lesson_ratings FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM lessons l
    JOIN enrollments e ON e.course_id = l.course_id
    WHERE l.id = lesson_ratings.lesson_id AND e.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update their own ratings"
ON public.lesson_ratings FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own ratings"
ON public.lesson_ratings FOR DELETE
USING (auth.uid() = user_id);

-- Lesson questions (Q&A between subscribers and creators)
CREATE TABLE public.lesson_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  question TEXT NOT NULL,
  answer TEXT,
  answered_by UUID,
  answered_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.lesson_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view questions of published course lessons"
ON public.lesson_questions FOR SELECT
USING (EXISTS (
  SELECT 1 FROM lessons l
  JOIN courses c ON c.id = l.course_id
  WHERE l.id = lesson_questions.lesson_id AND (c.status = 'published' OR c.creator_id = auth.uid())
));

CREATE POLICY "Enrolled users can ask questions"
ON public.lesson_questions FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM lessons l
    JOIN enrollments e ON e.course_id = l.course_id
    WHERE l.id = lesson_questions.lesson_id AND e.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update their own questions"
ON public.lesson_questions FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Creators can answer questions on their lessons"
ON public.lesson_questions FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM lessons l
  JOIN courses c ON c.id = l.course_id
  WHERE l.id = lesson_questions.lesson_id AND c.creator_id = auth.uid()
));

CREATE POLICY "Users can delete their own questions"
ON public.lesson_questions FOR DELETE
USING (auth.uid() = user_id);

-- Course average rating view for Top 10
CREATE OR REPLACE VIEW public.course_avg_ratings AS
SELECT 
  c.id as course_id,
  COALESCE(AVG(lr.rating), 0) as avg_rating,
  COUNT(lr.id) as total_ratings
FROM courses c
LEFT JOIN lessons l ON l.course_id = c.id
LEFT JOIN lesson_ratings lr ON lr.lesson_id = l.id
WHERE c.status = 'published'
GROUP BY c.id;

-- Triggers for updated_at
CREATE TRIGGER update_lesson_ratings_updated_at
BEFORE UPDATE ON public.lesson_ratings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lesson_questions_updated_at
BEFORE UPDATE ON public.lesson_questions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
