import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout, NavItem } from './DashboardLayout';
import {
  LayoutDashboard,
  Building2,
  Users,
  Globe,
  Server,
  Shield,
  CreditCard,
  BarChart3,
  Settings,
  Bell,
  Database,
  Activity,
} from 'lucide-react';

interface PlatformLayoutProps {
  children: ReactNode;
}

export function PlatformLayout({ children }: PlatformLayoutProps) {
  const { t } = useTranslation();

  const navItems: NavItem[] = [
    { href: '/platform', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/platform/tenants', icon: Building2, label: 'Tenants' },
    { href: '/platform/users', icon: Users, label: 'Usuários Globais' },
    { href: '/platform/domains', icon: Globe, label: 'Domínios' },
    { href: '/platform/infrastructure', icon: Server, label: 'Infraestrutura' },
    { href: '/platform/security', icon: Shield, label: 'Segurança' },
    { href: '/platform/database', icon: Database, label: 'Banco de Dados' },
    { href: '/platform/monitoring', icon: Activity, label: 'Monitoramento' },
    { href: '/platform/billing', icon: CreditCard, label: 'Faturamento Global' },
    { href: '/platform/analytics', icon: BarChart3, label: 'Analytics' },
    { href: '/platform/notifications', icon: Bell, label: 'Notificações' },
    { href: '/platform/settings', icon: Settings, label: 'Configurações' },
  ];

  return (
    <DashboardLayout
      title="Platform Core"
      subtitle="Controle global da plataforma BeautyStream"
      navItems={navItems}
      accentColor="primary"
      icon={Globe}
      roleLabel="Super Administrador"
    >
      {children}
    </DashboardLayout>
  );
}
