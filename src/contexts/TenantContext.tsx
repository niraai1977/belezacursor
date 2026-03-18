import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '@/integrations/supabase/client';
import type { Tenant, TenantFeatures, TenantSettings } from '@/types/tenant';

interface TenantContextState {
  currentTenant: Tenant | null;
  tenants: Tenant[];
  isLoading: boolean;
  setCurrentTenant: (tenant: Tenant | null) => void;
  hasFeature: (feature: keyof TenantFeatures) => boolean;
  getSetting: <K extends keyof TenantSettings>(key: K) => TenantSettings[K] | undefined;
  refreshTenants: () => Promise<void>;
}

const TenantContext = createContext<TenantContextState | undefined>(undefined);

interface TenantProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = 'beautystream-current-tenant';

export function TenantProvider({ children }: TenantProviderProps) {
  const { user, isAuthenticated } = useAuth();
  const [currentTenant, setCurrentTenantState] = useState<Tenant | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTenants = useCallback(async () => {
    if (!user) {
      setTenants([]);
      setIsLoading(false);
      return;
    }

    try {
      // Get tenant IDs the user is a member of
      const { data: memberships, error: memError } = await supabase
        .from('tenant_members')
        .select('tenant_id')
        .eq('user_id', user.id)
        .eq('is_active', true);

      if (memError) throw memError;

      if (!memberships || memberships.length === 0) {
        setTenants([]);
        setIsLoading(false);
        return;
      }

      const tenantIds = memberships.map(m => m.tenant_id);

      const { data: tenantRows, error: tError } = await supabase
        .from('tenants')
        .select('*')
        .in('id', tenantIds);

      if (tError) throw tError;

      const mapped: Tenant[] = (tenantRows || []).map(row => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        logo_url: row.logo_url,
        status: row.status as Tenant['status'],
        plan: row.plan as Tenant['plan'],
        primary_color: row.primary_color,
        secondary_color: row.secondary_color,
        accent_color: row.accent_color,
        features: row.features as unknown as TenantFeatures,
        settings: row.settings as unknown as TenantSettings,
        created_at: row.created_at,
        updated_at: row.updated_at,
        owner_id: row.owner_id,
      }));

      setTenants(mapped);
    } catch (error) {
      console.error('Error fetching tenants:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTenants();
    } else {
      setTenants([]);
      setCurrentTenantState(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, fetchTenants]);

  // Restore current tenant from storage
  useEffect(() => {
    const storedTenantId = localStorage.getItem(STORAGE_KEY);
    if (storedTenantId && tenants.length > 0) {
      const found = tenants.find((t) => t.id === storedTenantId);
      if (found) {
        setCurrentTenantState(found);
      } else if (tenants.length > 0) {
        setCurrentTenantState(tenants[0]);
      }
    } else if (tenants.length > 0) {
      setCurrentTenantState(tenants[0]);
    }
  }, [tenants]);

  const setCurrentTenant = (tenant: Tenant | null) => {
    setCurrentTenantState(tenant);
    if (tenant) {
      localStorage.setItem(STORAGE_KEY, tenant.id);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const hasFeature = (feature: keyof TenantFeatures): boolean => {
    if (!currentTenant) return false;
    return currentTenant.features[feature] ?? false;
  };

  const getSetting = <K extends keyof TenantSettings>(key: K): TenantSettings[K] | undefined => {
    if (!currentTenant) return undefined;
    return currentTenant.settings[key];
  };

  const refreshTenants = async () => {
    await fetchTenants();
  };

  const value: TenantContextState = {
    currentTenant,
    tenants,
    isLoading,
    setCurrentTenant,
    hasFeature,
    getSetting,
    refreshTenants,
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  
  return context;
}
