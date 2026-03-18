CREATE POLICY "Tenant admins can update their tenant"
ON public.tenants FOR UPDATE
TO authenticated
USING (has_tenant_role(auth.uid(), 'tenant_admin'::app_role, id))
WITH CHECK (has_tenant_role(auth.uid(), 'tenant_admin'::app_role, id));