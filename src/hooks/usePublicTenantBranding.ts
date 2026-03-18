import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { BrandingConfig } from '@/hooks/useTenantBranding';

type SimpleHomeEditor = {
  hero_title?: string;
  hero_subtitle?: string;
  hero_description?: string;
  hero_primary_button_text?: string;
  hero_primary_button_link?: string;
  hero_secondary_button_text?: string;
  hero_secondary_button_link?: string;
  hero_visible?: boolean;
  hero_preview_url?: string;
  hero_author_name?: string;
  hero_modules_count?: number;
  hero_duration?: string;
  hero_level?: string;
  hero_long_description?: string;
  hero_overlay_opacity?: number;
  hero_image_url?: string;
  hero_category?: string;
  cta_title?: string;
  cta_subtitle?: string;
  cta_button_text?: string;
  cta_button_link?: string;
  cta_visible?: boolean;
  login_image_url?: string;
};

interface PublicTenantBrandingPayload {
  tenant: {
    id: string;
    name: string;
    logo_url: string | null;
    primary_color: string | null;
    secondary_color: string | null;
    accent_color: string | null;
    updated_at?: string | null;
  } | null;
  simple_home_editor: SimpleHomeEditor;
  branding: Partial<BrandingConfig>;
}

export function usePublicTenantBranding() {
  const [loading, setLoading] = useState(true);
  const [tenant, setTenant] = useState<PublicTenantBrandingPayload['tenant']>(null);
  const [simple, setSimple] = useState<SimpleHomeEditor>({});
  const [branding, setBranding] = useState<Partial<BrandingConfig>>({});

  const fetchPublicBranding = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('public-tenant-branding', { body: {} });
      if (error || !data) return;

      setTenant(data.tenant ?? null);
      setSimple((data.simple_home_editor ?? {}) as SimpleHomeEditor);
      setBranding((data.branding ?? {}) as Partial<BrandingConfig>);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicBranding();
  }, [fetchPublicBranding]);

  // Realtime: re-fetch when tenants table changes
  useEffect(() => {
    const channel = supabase
      .channel('public-branding-sync')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'tenants' },
        () => {
          // Refetch branding when any tenant is updated
          fetchPublicBranding();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [fetchPublicBranding]);

  return { loading, tenant, simple, branding, refetch: fetchPublicBranding };
}
