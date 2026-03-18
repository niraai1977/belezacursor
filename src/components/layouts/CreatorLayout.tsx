import { ReactNode, useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout, NavItem } from './DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import {
  LayoutDashboard,
  Video,
  BookOpen,
  Calendar,
  Users,
  BarChart3,
  MessageSquare,
  DollarSign,
  Settings,
  Sparkles,
} from 'lucide-react';

interface CreatorLayoutProps {
  children: ReactNode;
}

export function CreatorLayout({ children }: CreatorLayoutProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [scheduledCount, setScheduledCount] = useState(0);

  const fetchCount = useCallback(async () => {
    if (!user) return;
    const { count } = await supabase
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('creator_id', user.id)
      .eq('status', 'scheduled');
    setScheduledCount(count || 0);
  }, [user]);

  useEffect(() => {
    fetchCount();
    const channel = supabase
      .channel('creator-events-badge')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, fetchCount)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchCount]);

  const navItems: NavItem[] = [
    { href: '/creator', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/creator/courses', icon: Video, label: 'Meus Cursos' },
    { href: '/creator/content', icon: BookOpen, label: 'Conteúdo' },
    { href: '/creator/live', icon: Calendar, label: 'Lives & Eventos', badge: scheduledCount > 0 ? scheduledCount : undefined },
    { href: '/creator/students', icon: Users, label: 'Alunos' },
    { href: '/creator/analytics', icon: BarChart3, label: 'Analytics' },
    { href: '/creator/community', icon: MessageSquare, label: 'Comunidade' },
    { href: '/creator/earnings', icon: DollarSign, label: 'Ganhos' },
    { href: '/creator/mentoring', icon: Sparkles, label: 'Mentoria' },
    { href: '/creator/settings', icon: Settings, label: 'Configurações' },
  ];

  return (
    <DashboardLayout
      title="Creator Hub"
      subtitle="Gerencie seus cursos e conecte-se com alunos"
      navItems={navItems}
      accentColor="primary"
      icon={Video}
      roleLabel="Colaborador / Criador"
    >
      {children}
    </DashboardLayout>
  );
}
