-- Update the validate_lesson_limits function to allow videos up to 50GB
CREATE OR REPLACE FUNCTION public.validate_lesson_limits()
  RETURNS trigger
  LANGUAGE plpgsql
  SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.video_size IS NOT NULL AND NEW.video_size > 53687091200 THEN
    RAISE EXCEPTION 'video_size must be <= 50GB';
  END IF;

  RETURN NEW;
END;
$function$;