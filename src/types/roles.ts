// Role Types for BeautyStream Platform
// Following multi-tenant architecture with global and tenant-specific roles

export type GlobalRole = 'super_admin' | 'developer_admin';

export type TenantRole = 'tenant_admin' | 'collaborator' | 'company' | 'subscriber';

export type AppRole = GlobalRole | TenantRole;

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  tenant_id?: string | null; // null for global roles
  created_at: string;
}

export interface RolePermission {
  role: AppRole;
  permissions: string[];
}

// Dashboard access by role
export const ROLE_DASHBOARD_ACCESS: Record<AppRole, string[]> = {
  // Global roles
  super_admin: [
    '/platform',
    '/dev-ops',
    '/tenant',
    '/creator',
    '/brand',
    '/app',
  ],
  developer_admin: ['/dev-ops'],

  // Tenant roles
  tenant_admin: ['/tenant', '/creator', '/brand', '/app'],
  collaborator: ['/creator', '/app'],
  company: ['/brand', '/app'],
  subscriber: ['/app'],
};

// Role display names
export const ROLE_DISPLAY_NAMES: Record<AppRole, Record<string, string>> = {
  super_admin: {
    'pt-BR': 'Super Administrador',
    en: 'Super Admin',
    es: 'Super Administrador',
  },
  developer_admin: {
    'pt-BR': 'Administrador de Desenvolvimento',
    en: 'Developer Admin',
    es: 'Administrador de Desarrollo',
  },
  tenant_admin: {
    'pt-BR': 'Administrador do Tenant',
    en: 'Tenant Admin',
    es: 'Administrador del Tenant',
  },
  collaborator: {
    'pt-BR': 'Colaborador',
    en: 'Collaborator',
    es: 'Colaborador',
  },
  company: {
    'pt-BR': 'Empresa',
    en: 'Company',
    es: 'Empresa',
  },
  subscriber: {
    'pt-BR': 'Assinante',
    en: 'Subscriber',
    es: 'Suscriptor',
  },
};

// Check if role is global
export const isGlobalRole = (role: AppRole): role is GlobalRole => {
  return role === 'super_admin' || role === 'developer_admin';
};

// Check if role is tenant-specific
export const isTenantRole = (role: AppRole): role is TenantRole => {
  return ['tenant_admin', 'collaborator', 'company', 'subscriber'].includes(role);
};

// Get highest priority role (higher index = higher priority for dashboard access)
export const getHighestRole = (roles: AppRole[]): AppRole => {
  // Priority order: super_admin has most access, subscriber has least
  const priority: AppRole[] = [
    'super_admin',
    'developer_admin',
    'tenant_admin',
    'collaborator',
    'company',
    'subscriber',
  ];

  for (const role of priority) {
    if (roles.includes(role)) {
      return role;
    }
  }

  return 'subscriber';
};

// Get default dashboard path for a role
export const getDefaultDashboardPath = (role: AppRole): string => {
  const paths = ROLE_DASHBOARD_ACCESS[role];
  return paths && paths.length > 0 ? paths[0] : '/app';
};

// Redirect to the dashboard of the highest-priority role.
// Only pure subscribers (no other roles) go to /app.
// Creators go to /creator, companies to /brand, etc.
export const getSmartDashboardPath = (roles: AppRole[]): string => {
  // Filter out 'subscriber' to find the "real" highest role
  const nonSubscriberRoles = roles.filter(r => r !== 'subscriber');

  // If no roles are resolved, fallback to public Home (safe default)
  if (nonSubscriberRoles.length === 0 && roles.length === 0) {
    return '/';
  }

  // If user only has 'subscriber', go to /app
  if (nonSubscriberRoles.length === 0) {
    return '/app';
  }

  const highestRole = getHighestRole(nonSubscriberRoles);
  return getDefaultDashboardPath(highestRole);
};

// Keep backward compat alias
export const getSubscriberFirstDashboardPath = getSmartDashboardPath;
