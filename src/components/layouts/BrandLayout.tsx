import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout, NavItem } from './DashboardLayout';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tag,
  Truck,
  BarChart3,
  MessageSquare,
  CreditCard,
  Settings,
  Users,
} from 'lucide-react';

interface BrandLayoutProps {
  children: ReactNode;
}

export function BrandLayout({ children }: BrandLayoutProps) {
  const { t } = useTranslation();

  const navItems: NavItem[] = [
    { href: '/brand', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/brand/products', icon: Package, label: 'Produtos' },
    { href: '/brand/orders', icon: ShoppingCart, label: 'Pedidos', badge: 12 },
    { href: '/brand/promotions', icon: Tag, label: 'Promoções' },
    { href: '/brand/shipping', icon: Truck, label: 'Envios' },
    { href: '/brand/analytics', icon: BarChart3, label: 'Analytics' },
    { href: '/brand/reviews', icon: MessageSquare, label: 'Avaliações' },
    { href: '/brand/customers', icon: Users, label: 'Clientes' },
    { href: '/brand/billing', icon: CreditCard, label: 'Faturamento' },
    { href: '/brand/settings', icon: Settings, label: 'Configurações' },
  ];

  return (
    <DashboardLayout
      title="Brand Market"
      subtitle="Gerencie seus produtos e vendas"
      navItems={navItems}
      accentColor="purple"
      icon={Package}
      roleLabel="Empresa / Marca"
    >
      {children}
    </DashboardLayout>
  );
}
