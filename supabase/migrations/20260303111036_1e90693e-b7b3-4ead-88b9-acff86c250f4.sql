
-- =====================================================
-- SECURITY HARDENING: Phase 1 - Restrict sensitive data exposure
-- =====================================================

-- 1. CREATOR_PROFILES: Replace public policy that exposes CPF/phone
-- Drop the overly permissive public policy
DROP POLICY IF EXISTS "Public can view verified creator profiles" ON public.creator_profiles;

-- Create a secure view for public creator data (no CPF, no phone)
CREATE OR REPLACE VIEW public.public_creator_profiles AS
SELECT
  id,
  user_id,
  full_name,
  bio,
  specialties,
  experience_years,
  experience_description,
  instagram_url,
  youtube_url,
  website_url,
  portfolio_urls,
  certifications,
  is_verified,
  created_at
FROM public.creator_profiles
WHERE is_verified = true;

-- 2. COMPANY_PROFILES: Replace public policy that exposes CNPJ/phones/addresses
DROP POLICY IF EXISTS "Public can view verified company profiles" ON public.company_profiles;

-- Create a secure view for public company data (no CNPJ, no phones, no addresses)
CREATE OR REPLACE VIEW public.public_company_profiles AS
SELECT
  id,
  user_id,
  company_name,
  trade_name,
  logo_url,
  segment,
  website_url,
  is_verified,
  created_at
FROM public.company_profiles
WHERE is_verified = true;

-- 3. PROFILES: Replace the overly broad public SELECT policy
DROP POLICY IF EXISTS "Public profiles are viewable by all authenticated users" ON public.profiles;

-- Create a secure view for public profile data (no phone)
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT
  id,
  user_id,
  display_name,
  avatar_url,
  bio,
  language,
  public_profile,
  created_at
FROM public.profiles
WHERE public_profile = true;

-- Admins and tenant admins still need full profile access
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  is_global_admin(auth.uid())
  OR has_role(auth.uid(), 'tenant_admin'::app_role)
);

-- 4. COURSE_VIEWS: Restrict INSERT to authenticated users only and tighten SELECT
DROP POLICY IF EXISTS "Anyone can record a course view" ON public.course_views;
DROP POLICY IF EXISTS "Public can read course views" ON public.course_views;

-- Only authenticated users can record views (tied to their user_id or anonymous)
CREATE POLICY "Authenticated users can record course views"
ON public.course_views
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() OR user_id IS NULL);

-- Creators can see views for their courses; users can see their own views
CREATE POLICY "Creators can view analytics for their courses"
ON public.course_views
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM courses
    WHERE courses.id = course_views.course_id
    AND courses.creator_id = auth.uid()
  )
  OR is_global_admin(auth.uid())
);

-- 5. COURSE_AVG_RATINGS view: Add RLS (it's a view, so we grant access)
-- Views inherit from base table RLS, but let's ensure proper access

-- 6. Restrict lesson_questions visibility to enrolled users + creators
DROP POLICY IF EXISTS "Users can view questions of published course lessons" ON public.lesson_questions;

CREATE POLICY "Enrolled users and creators can view lesson questions"
ON public.lesson_questions
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM lessons l
    JOIN courses c ON c.id = l.course_id
    WHERE l.id = lesson_questions.lesson_id
    AND (
      c.creator_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM enrollments e
        WHERE e.course_id = c.id AND e.user_id = auth.uid()
      )
    )
  )
  OR is_global_admin(auth.uid())
);
