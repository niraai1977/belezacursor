
-- Allow tenant_admin to view ALL courses (any status) for hero carousel management
CREATE POLICY "Tenant admins can view all courses"
ON public.courses
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'tenant_admin'::app_role)
);

-- Allow tenant_admin to view ALL mentorships (any status) 
CREATE POLICY "Tenant admins can view all mentorships"
ON public.mentorships
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'tenant_admin'::app_role)
);

-- Drop the old narrow policies that only allowed review/pending
DROP POLICY IF EXISTS "Tenant admins can view courses in review" ON public.courses;
DROP POLICY IF EXISTS "Tenant admins can view pending mentorships" ON public.mentorships;
