-- Enforce creator lesson limits at database level
CREATE OR REPLACE FUNCTION public.validate_lesson_limits()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.video_size IS NOT NULL AND NEW.video_size > 1073741824 THEN
    RAISE EXCEPTION 'video_size must be <= 1GB';
  END IF;

  IF NEW.duration_seconds IS NOT NULL AND NEW.duration_seconds > 900 THEN
    RAISE EXCEPTION 'duration_seconds must be <= 900 seconds (15 minutes)';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_lesson_limits ON public.lessons;
CREATE TRIGGER trg_validate_lesson_limits
BEFORE INSERT OR UPDATE ON public.lessons
FOR EACH ROW
EXECUTE FUNCTION public.validate_lesson_limits();