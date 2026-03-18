import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout, NavItem } from './DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  UserCog,
  Shield,
  Building2,
  CreditCard,
  Palette,
  BarChart3,
  Settings,
  Bell,
  FileText,
  Sparkles,
  ClipboardCheck,
} from 'lucide-react';

interface TenantLayoutProps {
  children: ReactNode;
}

export function TenantLayout({ children }: TenantLayoutProps) {
  const { t } = useTranslation();
  const { currentTenant } = useTenant();

  // Dynamic badge: count of pending creator profiles for current tenant only
  const { data: pendingCount = 0 } = useQuery({
    queryKey: ['tenant-pending-creators-count', currentTenant?.id],
    enabled: !!currentTenant?.id,
    queryFn: async () => {
      const { data: members, error: membersError } = await supabase
        .from('tenant_members')
        .select('user_id')
        .eq('tenant_id', currentTenant!.id)
        .eq('is_active', true);

      if (membersError || !members?.length) return 0;

      const memberIds = members.map((m) => m.user_id);

      const { count, error } = await supabase
        .from('creator_profiles')
        .select('id', { count: 'exact', head: true })
        .eq('is_verified', false)
        .in('user_id', memberIds);

      if (error) return 0;
      return count || 0;
    },
    staleTime: 30000,
  });

  const navItems: NavItem[] = [
    { href: '/tenant', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/tenant/users', icon: Users, label: 'Usuários' },
    { href: '/tenant/collaborators', icon: UserCog, label: 'Colaboradores', badge: pendingCount > 0 ? pendingCount : undefined },
    { href: '/tenant/content-approval', icon: ClipboardCheck, label: 'Aprovação de Conteúdo' },
    { href: '/tenant/courses', icon: BookOpen, label: 'Cursos' },
    { href: '/tenant/companies', icon: Building2, label: 'Empresas' },
    { href: '/tenant/permissions', icon: Shield, label: 'Permissões' },
    { href: '/tenant/mentors', icon: Users, label: 'Mentores' },
    { href: '/tenant/analytics', icon: BarChart3, label: 'Analytics' },
    { href: '/tenant/billing', icon: CreditCard, label: 'Faturamento' },
    { href: '/tenant/branding', icon: Palette, label: 'Personalização' },
    { href: '/tenant/design-system', icon: Sparkles, label: 'Design System' },
    { href: '/tenant/reports', icon: FileText, label: 'Relatórios' },
    { href: '/tenant/notifications', icon: Bell, label: 'Notificações' },
    { href: '/tenant/settings', icon: Settings, label: 'Configurações' },
  ];

  return (
    <DashboardLayout
      title="Tenant Control Center"
      subtitle="Administre sua organização e usuários"
      navItems={navItems}
      accentColor="blue"
      icon={Building2}
      roleLabel="Administrador do Tenant"
    >
      {children}
    </DashboardLayout>
  );
}
