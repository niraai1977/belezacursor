
CREATE POLICY "Admins can delete company profiles"
  ON public.company_profiles FOR DELETE
  USING (is_global_admin(auth.uid()));
