
-- Table for video provider settings (Panda Videos API configuration)
CREATE TABLE public.video_provider_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID REFERENCES public.tenants(id),
  provider TEXT NOT NULL DEFAULT 'panda_videos',
  is_enabled BOOLEAN NOT NULL DEFAULT false,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  configured_by UUID NOT NULL
);

ALTER TABLE public.video_provider_settings ENABLE ROW LEVEL SECURITY;

-- Super admins and developer admins can manage all settings
CREATE POLICY "Global admins can manage video provider settings"
ON public.video_provider_settings FOR ALL
USING (is_global_admin(auth.uid()))
WITH CHECK (is_global_admin(auth.uid()));

-- Tenant admins can manage their tenant's settings
CREATE POLICY "Tenant admins can manage their tenant video settings"
ON public.video_provider_settings FOR ALL
USING (tenant_id IS NOT NULL AND has_tenant_role(auth.uid(), 'tenant_admin', tenant_id))
WITH CHECK (tenant_id IS NOT NULL AND has_tenant_role(auth.uid(), 'tenant_admin', tenant_id));

-- Collaborators (creators) can view settings to use for uploads
CREATE POLICY "Collaborators can view enabled video settings"
ON public.video_provider_settings FOR SELECT
USING (is_enabled = true AND has_role(auth.uid(), 'collaborator'));

-- Trigger for updated_at
CREATE TRIGGER update_video_provider_settings_updated_at
BEFORE UPDATE ON public.video_provider_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add panda_video_id to lessons table for future video mapping
ALTER TABLE public.lessons ADD COLUMN panda_video_id TEXT DEFAULT NULL;
ALTER TABLE public.lessons ADD COLUMN video_provider TEXT DEFAULT 'local';
