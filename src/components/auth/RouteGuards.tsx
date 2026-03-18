import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { FullPageLoader } from '@/components/common/LoadingSpinner';
import { ROLE_DASHBOARD_ACCESS, getSmartDashboardPath, type AppRole } from '@/types/roles';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: AppRole[];
}

/**
 * Protects routes that require authentication.
 * Optionally checks if user has one of the required roles.
 */
export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, roles, rolesVerified } = useAuth();
  const location = useLocation();
  
  // Wait until session and roles check complete
  if (isLoading || (isAuthenticated && !rolesVerified)) {
    return <FullPageLoader text="Verificando permissões..." />;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }
  
  // If specific roles are required, check if user has any of them
  if (requiredRoles && requiredRoles.length > 0) {
    const hasRequiredRole = requiredRoles.some(role => roles.includes(role));
    if (!hasRequiredRole) {
      if (roles.length === 0) {
        return <Navigate to="/" replace />;
      }
      const defaultPath = getSmartDashboardPath(roles);
      return <Navigate to={defaultPath} replace />;
    }
  }
  
  return <>{children}</>;
}

interface PublicRouteProps {
  children: ReactNode;
}

/**
 * For routes that should only be accessible when NOT authenticated.
 * Redirects to the appropriate dashboard based on user's role.
 */
export function PublicRoute({ children }: PublicRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Wait until session check completes
  if (isLoading) {
    return <FullPageLoader text="Carregando..." />;
  }
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

/**
 * Redirects authenticated users to their default dashboard based on role.
 */
export function RoleBasedRedirect() {
  const { isAuthenticated, isLoading, roles, rolesVerified } = useAuth();
  
  if (isLoading) {
    return <FullPageLoader text="Carregando..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Wait for roles to be verified from the database
  if (!rolesVerified) {
    return <FullPageLoader text="Verificando permissões..." />;
  }
  
  // Fail-safe: never route to subscriber dashboard when roles are unresolved/empty
  if (roles.length === 0) {
    return <Navigate to="/" replace />;
  }

  const defaultPath = getSmartDashboardPath(roles);
  return <Navigate to={defaultPath} replace />;
}

/**
 * Helper hook to get allowed paths for current user
 */
export function useAllowedPaths(): string[] {
  const { roles } = useAuth();
  
  const allowedPaths = new Set<string>();
  
  roles.forEach(role => {
    const paths = ROLE_DASHBOARD_ACCESS[role] || [];
    paths.forEach(path => allowedPaths.add(path));
  });
  
  return Array.from(allowedPaths);
}
