-- Add user preferences columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS autoplay boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS video_quality text DEFAULT 'auto',
ADD COLUMN IF NOT EXISTS notifications_email boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS notifications_push boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS notifications_newsletter boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS save_history boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS public_profile boolean DEFAULT false;