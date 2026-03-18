import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout, NavItem } from './DashboardLayout';
import {
  LayoutDashboard,
  Terminal,
  Activity,
  Database,
  Server,
  GitBranch,
  Bug,
  Shield,
  Settings,
  Bell,
  Cpu,
  Network,
} from 'lucide-react';

interface DevOpsLayoutProps {
  children: ReactNode;
}

export function DevOpsLayout({ children }: DevOpsLayoutProps) {
  const { t } = useTranslation();

  const navItems: NavItem[] = [
    { href: '/dev-ops', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/dev-ops/logs', icon: Terminal, label: 'Logs' },
    { href: '/dev-ops/monitoring', icon: Activity, label: 'Monitoramento' },
    { href: '/dev-ops/database', icon: Database, label: 'Banco de Dados' },
    { href: '/dev-ops/servers', icon: Server, label: 'Servidores' },
    { href: '/dev-ops/deployments', icon: GitBranch, label: 'Deployments', badge: 1 },
    { href: '/dev-ops/errors', icon: Bug, label: 'Error Tracking' },
    { href: '/dev-ops/performance', icon: Cpu, label: 'Performance' },
    { href: '/dev-ops/network', icon: Network, label: 'Rede' },
    { href: '/dev-ops/security', icon: Shield, label: 'Segurança' },
    { href: '/dev-ops/alerts', icon: Bell, label: 'Alertas' },
    { href: '/dev-ops/settings', icon: Settings, label: 'Configurações' },
  ];

  return (
    <DashboardLayout
      title="Dev Operations"
      subtitle="Monitoramento técnico e ferramentas de debug"
      navItems={navItems}
      accentColor="green"
      icon={Terminal}
      roleLabel="Desenvolvedor Admin"
    >
      {children}
    </DashboardLayout>
  );
}
