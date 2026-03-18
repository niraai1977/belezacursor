CREATE OR REPLACE FUNCTION public.validate_lesson_limits()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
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