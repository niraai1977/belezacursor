
-- Allow tenant_admin to view courses in 'review' status for approval
CREATE POLICY "Tenant admins can view courses in review"
ON public.courses
FOR SELECT
TO authenticated
USING (
  status = 'review' AND has_role(auth.uid(), 'tenant_admin'::app_role)
);

-- Allow tenant_admin to update courses in 'review' status (approve/reject)
CREATE POLICY "Tenant admins can update courses in review"
ON public.courses
FOR UPDATE
TO authenticated
USING (
  status = 'review' AND has_role(auth.uid(), 'tenant_admin'::app_role)
)
WITH CHECK (
  has_role(auth.uid(), 'tenant_admin'::app_role)
);

-- Allow tenant_admin to view mentorships in 'pending' status for approval
CREATE POLICY "Tenant admins can view pending mentorships"
ON public.mentorships
FOR SELECT
TO authenticated
USING (
  status = 'pending' AND has_role(auth.uid(), 'tenant_admin'::app_role)
);

-- Allow tenant_admin to update mentorships in 'pending' status (approve/reject)
CREATE POLICY "Tenant admins can update pending mentorships"
ON public.mentorships
FOR UPDATE
TO authenticated
USING (
  status = 'pending' AND has_role(auth.uid(), 'tenant_admin'::app_role)
)
WITH CHECK (
  has_role(auth.uid(), 'tenant_admin'::app_role)
);
