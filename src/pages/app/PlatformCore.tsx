import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
// Layout provided by PlatformLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, Users, Activity, Globe, FileText, Plus, MoreVertical, Loader2,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { HelpGuide } from '@/components/common/HelpGuide';

const planColors: Record<string, string> = {
  free: 'bg-muted text-muted-foreground',
  starter: 'bg-blue-500/10 text-blue-500',
  professional: 'bg-purple-500/10 text-purple-500',
  enterprise: 'bg-primary/10 text-primary',
};

export default function PlatformCore() {
  const [loading, setLoading] = useState(true);
  const [tenants, setTenants] = useState<any[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalCourses, setTotalCourses] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const [tenantsRes, usersRes, coursesRes] = await Promise.all([
        supabase.from('tenants').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('courses').select('id', { count: 'exact', head: true }),
      ]);

      setTenants(tenantsRes.data || []);
      setTotalUsers(usersRes.count || 0);
      setTotalCourses(coursesRes.count || 0);
      setLoading(false);
    };
    fetch();
  }, []);

  const activeTenants = tenants.filter(t => t.status === 'active');

  const stats = [
    { icon: Building2, label: 'Tenants Ativos', value: activeTenants.length.toString(), change: `${tenants.length} total` },
    { icon: Users, label: 'Usuários Totais', value: totalUsers.toString(), change: 'na plataforma' },
    { icon: Activity, label: 'Cursos', value: totalCourses.toString(), change: 'criados' },
  ];

  return (
    <>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Globe className="h-5 w-5 text-primary" />
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">Super Admin</Badge>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Platform Core</h1>
            <p className="text-muted-foreground">Controle global da plataforma.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2"><FileText className="h-4 w-4" />Relatórios</Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.map((stat, index) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
                  <Card className="bg-card border-border/50 hover:border-primary/30 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <stat.icon className="h-4 w-4 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Tenants */}
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" />Tenants</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {tenants.length === 0 ? (
                  <div className="text-center py-8">
                    <Building2 className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="font-medium">Nenhum tenant criado</p>
                    <p className="text-sm text-muted-foreground mt-1">Tenants são criados automaticamente pelo sistema.</p>
                  </div>
                ) : (
                  tenants.map((tenant) => (
                    <div key={tenant.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{tenant.name}</p>
                            <Badge variant="outline" className={planColors[tenant.plan] || planColors.free}>
                              {tenant.plan?.charAt(0).toUpperCase() + tenant.plan?.slice(1)}
                            </Badge>
                            <Badge variant="outline" className={tenant.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}>
                              {tenant.status === 'active' ? 'Ativo' : tenant.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{tenant.slug}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Ver Detalhes</DropdownMenuItem>
                          <DropdownMenuItem>Configurações</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <HelpGuide
              title="Gestão da Plataforma"
              description="Guia do Super Admin"
              steps={[
                { title: 'Monitore os tenants', description: 'Acompanhe o status, plano e atividade de cada tenant da plataforma.' },
                { title: 'Gerencie usuários globais', description: 'Visualize todos os usuários da plataforma e seus papéis.' },
                { title: 'Revise relatórios', description: 'Acompanhe métricas globais de uso, cursos e receita.' },
              ]}
              tips={[
                'Tenants inativos não geram custos na plataforma.',
                'Use o painel de relatórios para acompanhar o crescimento mensal.',
              ]}
            />
          </>
        )}
      </div>
    </>
  );
}
