-- ============================================
-- BeautyStream Platform - Foundation Migration
-- Multi-tenant architecture with RBAC
-- ============================================

-- 1. Create Enum Types
-- ============================================

-- Role types
CREATE TYPE public.app_role AS ENUM (
  'super_admin',
  'developer_admin',
  'tenant_admin',
  'collaborator',
  'company',
  'subscriber'
);

-- Tenant status
CREATE TYPE public.tenant_status AS ENUM (
  'active',
  'inactive',
  'suspended',
  'pending'
);

-- Tenant plan
CREATE TYPE public.tenant_plan AS ENUM (
  'free',
  'starter',
  'professional',
  'enterprise'
);

-- 2. Create Tenants Table
-- ============================================

CREATE TABLE public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  status public.tenant_status NOT NULL DEFAULT 'pending',
  plan public.tenant_plan NOT NULL DEFAULT 'free',
  
  -- Branding
  primary_color TEXT DEFAULT '#D4A853',
  secondary_color TEXT,
  accent_color TEXT,
  
  -- Features (JSONB for flexibility)
  features JSONB NOT NULL DEFAULT '{
    "streaming": true,
    "community": false,
    "marketplace": false,
    "live_events": false,
    "certifications": false,
    "custom_domain": false,
    "white_label": false,
    "analytics_advanced": false,
    "api_access": false
  }'::jsonb,
  
  -- Settings (JSONB for flexibility)
  settings JSONB NOT NULL DEFAULT '{
    "default_language": "pt-BR",
    "timezone": "America/Sao_Paulo",
    "currency": "BRL",
    "commission_rate": 15,
    "payout_threshold": 100,
    "auto_approve_content": false,
    "require_email_verification": true
  }'::jsonb,
  
  -- Metadata
  owner_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Create Profiles Table
-- ============================================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Basic info
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  
  -- Contact
  phone TEXT,
  
  -- Preferences
  language TEXT DEFAULT 'pt-BR',
  theme TEXT DEFAULT 'dark',
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Create User Roles Table (RBAC)
-- ============================================

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  granted_by UUID,
  
  -- Unique constraint: one role per user per tenant (or global)
  UNIQUE (user_id, role, tenant_id)
);

-- 5. Create Tenant Members Table
-- ============================================

CREATE TABLE public.tenant_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Status
  is_active BOOLEAN NOT NULL DEFAULT true,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Unique constraint
  UNIQUE (tenant_id, user_id)
);

-- 6. Enable RLS
-- ============================================

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_members ENABLE ROW LEVEL SECURITY;

-- 7. Create Security Definer Functions
-- ============================================

-- Check if user has a specific role (global or in any tenant)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Check if user has a specific role in a specific tenant
CREATE OR REPLACE FUNCTION public.has_tenant_role(_user_id UUID, _role public.app_role, _tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND (tenant_id = _tenant_id OR tenant_id IS NULL)
  )
$$;

-- Check if user is a member of a tenant
CREATE OR REPLACE FUNCTION public.is_tenant_member(_user_id UUID, _tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.tenant_members
    WHERE user_id = _user_id
      AND tenant_id = _tenant_id
      AND is_active = true
  )
$$;

-- Check if user is super admin or developer admin
CREATE OR REPLACE FUNCTION public.is_global_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('super_admin', 'developer_admin')
      AND tenant_id IS NULL
  )
$$;

-- Get user roles (for auth context)
CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id UUID)
RETURNS TABLE(role public.app_role, tenant_id UUID)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role, tenant_id
  FROM public.user_roles
  WHERE user_id = _user_id
$$;

-- 8. Create RLS Policies
-- ============================================

-- Tenants Policies
CREATE POLICY "Global admins can view all tenants"
  ON public.tenants FOR SELECT
  TO authenticated
  USING (public.is_global_admin(auth.uid()));

CREATE POLICY "Tenant members can view their tenant"
  ON public.tenants FOR SELECT
  TO authenticated
  USING (public.is_tenant_member(auth.uid(), id));

CREATE POLICY "Super admins can manage all tenants"
  ON public.tenants FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Tenant owners can update their tenant"
  ON public.tenants FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Profiles Policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Public profiles are viewable by all authenticated users"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

-- User Roles Policies (using security definer functions to avoid recursion)
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Super admins can manage all roles"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Tenant admins can manage roles in their tenant"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (
    tenant_id IS NOT NULL 
    AND public.has_tenant_role(auth.uid(), 'tenant_admin', tenant_id)
    AND role NOT IN ('super_admin', 'developer_admin')
  )
  WITH CHECK (
    tenant_id IS NOT NULL 
    AND public.has_tenant_role(auth.uid(), 'tenant_admin', tenant_id)
    AND role NOT IN ('super_admin', 'developer_admin')
  );

-- Tenant Members Policies
CREATE POLICY "Users can view tenant memberships they belong to"
  ON public.tenant_members FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Tenant admins can view all members of their tenant"
  ON public.tenant_members FOR SELECT
  TO authenticated
  USING (public.has_tenant_role(auth.uid(), 'tenant_admin', tenant_id));

CREATE POLICY "Tenant admins can manage members of their tenant"
  ON public.tenant_members FOR ALL
  TO authenticated
  USING (public.has_tenant_role(auth.uid(), 'tenant_admin', tenant_id))
  WITH CHECK (public.has_tenant_role(auth.uid(), 'tenant_admin', tenant_id));

CREATE POLICY "Super admins can manage all tenant members"
  ON public.tenant_members FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

-- 9. Create Triggers for Updated At
-- ============================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON public.tenants
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 10. Create Profile on User Signup
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  
  -- Assign default subscriber role (global)
  INSERT INTO public.user_roles (user_id, role, tenant_id)
  VALUES (NEW.id, 'subscriber', NULL);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 11. Create Indexes for Performance
-- ============================================

CREATE INDEX idx_tenants_slug ON public.tenants(slug);
CREATE INDEX idx_tenants_owner ON public.tenants(owner_id);
CREATE INDEX idx_tenants_status ON public.tenants(status);

CREATE INDEX idx_profiles_user ON public.profiles(user_id);

CREATE INDEX idx_user_roles_user ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_tenant ON public.user_roles(tenant_id);
CREATE INDEX idx_user_roles_role ON public.user_roles(role);

CREATE INDEX idx_tenant_members_tenant ON public.tenant_members(tenant_id);
CREATE INDEX idx_tenant_members_user ON public.tenant_members(user_id);