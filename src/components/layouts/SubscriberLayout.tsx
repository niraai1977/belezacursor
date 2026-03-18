import { ReactNode } from 'react';
import { DashboardLayout, NavItem } from './DashboardLayout';
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  ShoppingBag,
  CreditCard,
  User,
  Settings,
  HelpCircle,
  Play,
} from 'lucide-react';

interface SubscriberLayoutProps {
  children: ReactNode;
}

export function SubscriberLayout({ children }: SubscriberLayoutProps) {
  const navItems: NavItem[] = [
    { href: '/app', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/app/my-courses', icon: BookOpen, label: 'Meus Cursos' },
    { href: '/app/my-mentorships', icon: GraduationCap, label: 'Minhas Mentorias' },
    { href: '/app/marketplace', icon: ShoppingBag, label: 'Marketplace' },
    { href: '/app/subscription', icon: CreditCard, label: 'Assinatura' },
    { href: '/app/profile', icon: User, label: 'Perfil' },
    { href: '/app/settings', icon: Settings, label: 'Configurações' },
    { href: '/app/help', icon: HelpCircle, label: 'Ajuda' },
  ];

  return (
    <DashboardLayout
      title="BeautyStream"
      subtitle="Seu painel de assinante"
      navItems={navItems}
      accentColor="primary"
      icon={Play}
      roleLabel="Assinante"
    >
      {children}
    </DashboardLayout>
  );
}
