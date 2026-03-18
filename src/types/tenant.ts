// Tenant Types for BeautyStream Platform
// Multi-tenant architecture definitions

export type TenantStatus = 'active' | 'inactive' | 'suspended' | 'pending';

export type TenantPlan = 'free' | 'starter' | 'professional' | 'enterprise';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  status: TenantStatus;
  plan: TenantPlan;
  
  // Branding
  primary_color?: string | null;
  secondary_color?: string | null;
  accent_color?: string | null;
  
  // Settings
  features: TenantFeatures;
  settings: TenantSettings;
  
  // Metadata
  created_at: string;
  updated_at: string;
  owner_id: string;
}

export interface TenantFeatures {
  streaming: boolean;
  community: boolean;
  marketplace: boolean;
  live_events: boolean;
  certifications: boolean;
  custom_domain: boolean;
  white_label: boolean;
  analytics_advanced: boolean;
  api_access: boolean;
}

export interface TenantSettings {
  default_language: string;
  timezone: string;
  currency: string;
  commission_rate: number; // percentage
  payout_threshold: number;
  auto_approve_content: boolean;
  require_email_verification: boolean;
}

// Default features by plan
export const PLAN_FEATURES: Record<TenantPlan, TenantFeatures> = {
  free: {
    streaming: true,
    community: false,
    marketplace: false,
    live_events: false,
    certifications: false,
    custom_domain: false,
    white_label: false,
    analytics_advanced: false,
    api_access: false,
  },
  starter: {
    streaming: true,
    community: true,
    marketplace: false,
    live_events: false,
    certifications: true,
    custom_domain: false,
    white_label: false,
    analytics_advanced: false,
    api_access: false,
  },
  professional: {
    streaming: true,
    community: true,
    marketplace: true,
    live_events: true,
    certifications: true,
    custom_domain: true,
    white_label: false,
    analytics_advanced: true,
    api_access: true,
  },
  enterprise: {
    streaming: true,
    community: true,
    marketplace: true,
    live_events: true,
    certifications: true,
    custom_domain: true,
    white_label: true,
    analytics_advanced: true,
    api_access: true,
  },
};

// Default settings
export const DEFAULT_TENANT_SETTINGS: TenantSettings = {
  default_language: 'pt-BR',
  timezone: 'America/Sao_Paulo',
  currency: 'BRL',
  commission_rate: 15,
  payout_threshold: 100,
  auto_approve_content: false,
  require_email_verification: true,
};

// Plan display names
export const PLAN_DISPLAY_NAMES: Record<TenantPlan, Record<string, string>> = {
  free: {
    'pt-BR': 'Gratuito',
    en: 'Free',
    es: 'Gratis',
  },
  starter: {
    'pt-BR': 'Iniciante',
    en: 'Starter',
    es: 'Inicial',
  },
  professional: {
    'pt-BR': 'Profissional',
    en: 'Professional',
    es: 'Profesional',
  },
  enterprise: {
    'pt-BR': 'Empresarial',
    en: 'Enterprise',
    es: 'Empresarial',
  },
};
