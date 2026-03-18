import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { AppRole } from '@/types/roles';

function clearNavigationCache() {
  try {
    localStorage.removeItem('nav-persisted-state');
    Object.keys(localStorage)
      .filter((key) => key.startsWith('scroll-pos-'))
      .forEach((key) => localStorage.removeItem(key));
  } catch {}
}

// --- Context ---
interface AuthContextState {
  user: User | null;
  session: Session | null;
  roles: AppRole[];
  isLoading: boolean;
  isLoadingRoles: boolean;
  isAuthenticated: boolean;
  rolesVerified: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  hasRole: (role: AppRole) => boolean;
  hasAnyRole: (roles: AppRole[]) => boolean;
  refreshRoles: () => Promise<void>;
}

const AuthContext = createContext<AuthContextState | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  // Always start loading — we need to confirm session with the server
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  // Track whether real (non-cached) roles have been loaded at least once
  const [rolesVerified, setRolesVerified] = useState(false);

  const fetchUserRoles = useCallback(async (userId: string): Promise<AppRole[]> => {
    setIsLoadingRoles(true);
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      if (error) {
        // Fallback through SECURITY DEFINER RPC to avoid transient policy/query issues
        const { data: rpcData, error: rpcError } = await supabase.rpc('get_user_roles', { _user_id: userId });
        if (rpcError) {
          console.error('[AuthContext] Error fetching roles (query + rpc):', rpcError);
          throw rpcError;
        }

        const rpcRoles = (rpcData ?? []).map((r: any) => r.role as AppRole).filter(Boolean);
        return rpcRoles.length > 0 ? rpcRoles : ['subscriber'];
      }

      if (!data || data.length === 0) {
        return ['subscriber'];
      }

      return data.map(r => r.role as AppRole);
    } catch (error) {
      console.error('[AuthContext] Error fetching roles:', error);
      throw error;
    } finally {
      setIsLoadingRoles(false);
    }
  }, []);

  const ensureSubscriberSubscription = useCallback(async (userId: string, userRoles: AppRole[]) => {
    if (!userRoles.includes('subscriber')) return;
    try {
      const { count, error: countError } = await supabase
        .from('user_subscriptions' as any)
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);
      if (countError) return;
      if ((count ?? 0) === 0) {
        await supabase
          .from('user_subscriptions' as any)
          .upsert({ user_id: userId, plan: 'free', status: 'active' }, { onConflict: 'user_id' });
      }
    } catch {}
  }, []);

  const refreshRoles = useCallback(async () => {
    if (user) {
      const userRoles = await fetchUserRoles(user.id);
      setRoles(userRoles);
      await ensureSubscriberSubscription(user.id, userRoles);
    }
  }, [user, fetchUserRoles, ensureSubscriberSubscription]);

  useEffect(() => {
    let isMounted = true;
    let failSafeTimeout: number | null = null;
    
    const loadRolesForUser = async (userId: string) => {
      try {
        const userRoles = await fetchUserRoles(userId);
        if (isMounted) {
          setRoles(userRoles);
          setRolesVerified(true);
        }
        // Fire and forget - don't await inside auth callback chain
        ensureSubscriberSubscription(userId, userRoles);
      } catch (error) {
        console.error('[AuthContext] Error loading roles:', error);
        if (isMounted) {
          setRoles([]);
          setRolesVerified(true);
        }
      }
    };
    
    // Set up auth state listener - NO awaits inside callback
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (!isMounted) return;
        
        setSession(newSession);
        setUser(newSession?.user ?? null);
        
        if (newSession?.user) {
          // Reset role state first to avoid stale-role race conditions between sessions
          setRoles([]);
          setRolesVerified(false);

          // Defer async work to avoid blocking auth event processing
          setTimeout(() => {
            if (isMounted) {
              loadRolesForUser(newSession.user.id);
            }
          }, 0);
        } else {
          setRoles([]);
          setIsLoading(false);
        }
      }
    );

    // Prevent infinite loading screen in restricted environments
    failSafeTimeout = window.setTimeout(() => {
      if (!isMounted) return;
      setIsLoading(false);
    }, 8000);

    // Check for existing session
    const initializeAuth = async () => {
      try {
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        
        if (!isMounted) return;
        
        setSession(existingSession);
        setUser(existingSession?.user ?? null);
        
        if (existingSession?.user) {
          setRoles([]);
          setRolesVerified(false);
          await loadRolesForUser(existingSession.user.id);
        }
      } catch (error) {
        console.error('[AuthContext] Error initializing auth:', error);
      } finally {
        if (isMounted) setIsLoading(false);
        if (failSafeTimeout) {
          window.clearTimeout(failSafeTimeout);
          failSafeTimeout = null;
        }
      }
    };
    
    initializeAuth();

    return () => {
      isMounted = false;
      if (failSafeTimeout) {
        window.clearTimeout(failSafeTimeout);
        failSafeTimeout = null;
      }
      subscription.unsubscribe();
    };
  }, [fetchUserRoles, ensureSubscriberSubscription]);

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error as Error | null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: redirectUrl },
      });
      return { error: error as Error | null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    // Clear app state first to avoid redirect races back to protected routes.
    clearNavigationCache();
    setUser(null);
    setSession(null);
    setRoles([]);
    setRolesVerified(false);

    try {
      // Local scope guarantees immediate client logout even with transient network issues.
      await supabase.auth.signOut({ scope: 'local' });
    } catch (error) {
      console.error('[AuthContext] signOut fallback (local state already cleared):', error);
    }
  };

  const hasRole = (role: AppRole): boolean => roles.includes(role);
  const hasAnyRole = (checkRoles: AppRole[]): boolean => checkRoles.some(r => roles.includes(r));

  const value: AuthContextState = {
    user,
    session,
    roles,
    isLoading,
    isLoadingRoles,
    rolesVerified,
    // Only consider authenticated with a real server-confirmed session
    isAuthenticated: !!session,
    signIn,
    signUp,
    signOut,
    hasRole,
    hasAnyRole,
    refreshRoles,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
