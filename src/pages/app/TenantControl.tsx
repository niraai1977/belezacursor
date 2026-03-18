import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
// Layout provided by TenantLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Users, UserCog, Building2, Shield, TrendingUp, MoreVertical,
  Mail, Clock, CheckCircle, XCircle, UserPlus, Activity, DollarSign,
  Bell, FileText, Globe, Zap,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { toast } from 'sonner';

const roleLabels: Record<string, { label: string; color: string }> = {
  subscriber: { label: 'Assinante', color: 'bg-muted text-muted-foreground' },
  collaborator: { label: 'Colaborador', color: 'bg-primary/10 text-primary' },
  company: { label: 'Empresa', color: 'bg-purple-500/10 text-purple-500' },
  mentor: { label: 'Mentor', color: 'bg-blue-500/10 text-blue-500' },
  tenant_admin: { label: 'Admin', color: 'bg-red-500/10 text-red-500' },
  super_admin: { label: 'Super Admin', color: 'bg-red-500/10 text-red-500' },
  developer_admin: { label: 'Dev Admin', color: 'bg-orange-500/10 text-orange-500' },
};

function StatCard({ icon: Icon, label, value, change, changeType, index }: { icon: any; label: string; value: string; change: string; changeType: string; index: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
      <Card className="bg-card border-border/50 hover:border-primary/30 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          <p className={`text-xs mt-1 ${changeType === 'positive' ? 'text-green-500' : changeType === 'negative' ? 'text-destructive' : 'text-muted-foreground'}`}>{change}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function TenantControl() {
  const navigate = useNavigate();
  const { currentTenant } = useTenant();

  // Fetch real tenant members with profiles and roles
  const { data: members = [] } = useQuery({
    queryKey: ['tenant-dashboard-members', currentTenant?.id],
    enabled: !!currentTenant?.id,
    queryFn: async () => {
      const { data: tenantMembers, error } = await supabase
        .from('tenant_members')
        .select('user_id, is_active, joined_at')
        .eq('tenant_id', currentTenant!.id)
        .order('joined_at', { ascending: false });
      if (error) throw error;
      if (!tenantMembers?.length) return [];

      const userIds = tenantMembers.map(m => m.user_id);
      const [{ data: profiles }, { data: roles }] = await Promise.all([
        supabase.from('profiles').select('user_id, display_name, avatar_url').in('user_id', userIds),
        supabase.from('user_roles').select('user_id, role').in('user_id', userIds),
      ]);

      return tenantMembers.map(m => {
        const profile = profiles?.find(p => p.user_id === m.user_id);
        const role = roles?.find(r => r.user_id === m.user_id);
        return {
          user_id: m.user_id,
          display_name: profile?.display_name || 'Sem nome',
          avatar_url: profile?.avatar_url,
          role: role?.role || 'subscriber',
          is_active: m.is_active,
          joined_at: m.joined_at,
        };
      });
    },
  });

  // Fetch pending creator profiles (not verified)
  const { data: pendingCreators = [] } = useQuery({
    queryKey: ['tenant-pending-creators'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('creator_profiles')
        .select('id, user_id, full_name, bio, is_verified')
        .eq('is_verified', false);
      if (error) throw error;

      if (!data?.length) return [];
      const userIds = data.map(c => c.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, display_name').in('user_id', userIds);

      return data.map(c => ({
        ...c,
        email: profiles?.find(p => p.user_id === c.user_id)?.display_name || c.full_name,
        type: 'collaborator' as const,
      }));
    },
  });

  // Fetch pending company profiles (not verified)
  const { data: pendingCompanies = [] } = useQuery({
    queryKey: ['tenant-pending-companies'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_profiles')
        .select('id, user_id, company_name, segment, is_verified')
        .eq('is_verified', false);
      if (error) throw error;
      return (data || []).map(c => ({
        ...c,
        type: 'company' as const,
      }));
    },
  });

  // Fetch real counts
  const { data: companiesCount = 0 } = useQuery({
    queryKey: ['tenant-companies-count'],
    queryFn: async () => {
      const { count, error } = await supabase.from('company_profiles').select('id', { count: 'exact', head: true });
      if (error) throw error;
      return count || 0;
    },
  });

  const { data: coursesCount = 0 } = useQuery({
    queryKey: ['tenant-courses-count'],
    queryFn: async () => {
      const { count, error } = await supabase.from('courses').select('id', { count: 'exact', head: true });
      if (error) throw error;
      return count || 0;
    },
  });

  const { data: mentorshipsCount = 0 } = useQuery({
    queryKey: ['tenant-mentorships-count'],
    queryFn: async () => {
      const { count, error } = await supabase.from('mentorships').select('id', { count: 'exact', head: true }).eq('status', 'active');
      if (error) throw error;
      return count || 0;
    },
  });

  // Computed stats
  const activeMembers = members.filter(m => m.is_active);
  const collaborators = members.filter(m => m.role === 'collaborator');
  const subscribers = members.filter(m => m.role === 'subscriber');
  const pendingTotal = pendingCreators.length + pendingCompanies.length;

  const stats = [
    { icon: Users, label: 'Usuários Ativos', value: activeMembers.length.toString(), change: `${members.length} total`, changeType: 'neutral' },
    { icon: UserCog, label: 'Colaboradores', value: collaborators.length.toString(), change: pendingCreators.length > 0 ? `${pendingCreators.length} pendente(s)` : 'Nenhum pendente', changeType: pendingCreators.length > 0 ? 'neutral' : 'positive' },
    { icon: Users, label: 'Assinantes', value: subscribers.length.toString(), change: 'Membros ativos', changeType: 'neutral' },
    { icon: Building2, label: 'Empresas', value: companiesCount.toString(), change: pendingCompanies.length > 0 ? `${pendingCompanies.length} pendente(s)` : 'Nenhuma pendente', changeType: pendingCompanies.length > 0 ? 'neutral' : 'positive' },
    { icon: Activity, label: 'Cursos', value: coursesCount.toString(), change: 'Total na plataforma', changeType: 'neutral' },
    { icon: Globe, label: 'Mentorias', value: mentorshipsCount.toString(), change: 'Ativas', changeType: 'neutral' },
  ];

  // Approve / Reject handlers
  const handleApproveCreator = async (id: string) => {
    const { error } = await supabase.from('creator_profiles').update({ is_verified: true }).eq('id', id);
    if (error) { toast.error('Erro ao aprovar: ' + error.message); return; }
    toast.success('Colaborador aprovado!');
  };

  const handleApproveCompany = async (id: string) => {
    const { error } = await supabase.from('company_profiles').update({ is_verified: true }).eq('id', id);
    if (error) { toast.error('Erro ao aprovar: ' + error.message); return; }
    toast.success('Empresa aprovada!');
  };

  const allPending = [
    ...pendingCreators.map(c => ({ id: c.id, name: c.full_name, description: c.bio || '', type: 'collaborator', onApprove: () => handleApproveCreator(c.id) })),
    ...pendingCompanies.map(c => ({ id: c.id, name: c.company_name, description: c.segment || '', type: 'company', onApprove: () => handleApproveCompany(c.id) })),
  ];

  const typeLabels: Record<string, { label: string; color: string }> = {
    collaborator: { label: 'Colaborador', color: 'bg-primary/10 text-primary border-primary/30' },
    company: { label: 'Empresa', color: 'bg-purple-500/10 text-purple-500 border-purple-500/30' },
  };

  // Tenant status
  const plan = currentTenant?.plan || 'free';
  const planLimits: Record<string, { users: number; storage: number }> = {
    free: { users: 50, storage: 5 },
    starter: { users: 500, storage: 25 },
    professional: { users: 2000, storage: 100 },
    enterprise: { users: 10000, storage: 500 },
  };
  const limits = planLimits[plan] || planLimits.free;
  const userPercent = Math.min(100, Math.round((activeMembers.length / limits.users) * 100));

  return (
    <>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Painel de Administração</h1>
            <p className="text-muted-foreground">Gerencie usuários, colaboradores e empresas do seu tenant.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" onClick={() => navigate('/tenant/reports')}><FileText className="h-4 w-4" />Relatórios</Button>
            <Button className="gap-2 bg-primary hover:bg-primary/90" onClick={() => navigate('/tenant/users')}><UserPlus className="h-4 w-4" />Convidar</Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((stat, index) => <StatCard key={stat.label} {...stat} index={index} />)}
        </div>

        {/* Pending Approvals */}
        {allPending.length > 0 && (
          <Card className="bg-card border-border/50 border-l-4 border-l-yellow-500">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-500" />Aprovações Pendentes ({allPending.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {allPending.map((item) => {
                const typeConfig = typeLabels[item.type] || typeLabels.collaborator;
                return (
                  <div key={item.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border/50 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary">{item.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{item.name}</p>
                          <Badge variant="outline" className={typeConfig.color}>{typeConfig.label}</Badge>
                        </div>
                        {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="text-green-500 border-green-500/30 hover:bg-green-500/10 gap-1" onClick={item.onApprove}>
                        <CheckCircle className="h-4 w-4" />Aprovar
                      </Button>
                      <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10">
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* No pending - show empty state */}
        {allPending.length === 0 && (
          <Card className="bg-card border-border/50">
            <CardContent className="py-8 text-center">
              <CheckCircle className="h-10 w-10 text-green-500 mx-auto mb-3" />
              <p className="font-medium text-foreground">Nenhuma aprovação pendente</p>
              <p className="text-sm text-muted-foreground mt-1">Todos os perfis de colaboradores e empresas estão em dia.</p>
            </CardContent>
          </Card>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Users List */}
          <div className="lg:col-span-2">
            <Card className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Usuários do Tenant</CardTitle>
                <Button variant="outline" size="sm" onClick={() => navigate('/tenant/users')}>Ver Todos</Button>
              </CardHeader>
              <CardContent>
                {members.length === 0 ? (
                  <div className="py-8 text-center">
                    <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="font-medium text-foreground">Nenhum usuário encontrado</p>
                    <p className="text-sm text-muted-foreground mt-1">Convide membros para o seu tenant.</p>
                    <Button className="mt-4 gap-2" onClick={() => navigate('/tenant/users')}><UserPlus className="h-4 w-4" />Convidar Usuários</Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {members.slice(0, 8).map((user) => {
                      const roleConfig = roleLabels[user.role] || roleLabels.subscriber;
                      return (
                        <div key={user.user_id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                {user.display_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">{user.display_name}</p>
                              <p className="text-xs text-muted-foreground">{new Date(user.joined_at).toLocaleDateString('pt-BR')}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className={roleConfig.color}>{roleConfig.label}</Badge>
                            <Badge variant={user.is_active ? 'default' : 'secondary'} className={user.is_active ? 'bg-green-500/10 text-green-500 border-green-500/30' : ''}>
                              {user.is_active ? 'Ativo' : 'Inativo'}
                            </Badge>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => navigate('/tenant/users')}>Ver Perfil</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigate('/tenant/permissions')}>Editar Permissões</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="bg-card border-border/50">
              <CardHeader><CardTitle className="text-base">Ações Rápidas</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate('/tenant/collaborators')}><UserCog className="h-4 w-4" />Gerenciar Colaboradores</Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate('/tenant/companies')}><Building2 className="h-4 w-4" />Gerenciar Empresas</Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate('/tenant/permissions')}><Shield className="h-4 w-4" />Configurar Permissões</Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate('/tenant/billing')}><DollarSign className="h-4 w-4" />Ver Faturamento</Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate('/tenant/branding')}><Globe className="h-4 w-4" />Personalizar Tenant</Button>
              </CardContent>
            </Card>

            {/* System Status */}
            <Card className="bg-card border-border/50">
              <CardHeader><CardTitle className="text-base">Status do Tenant</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm text-muted-foreground">Limite de Usuários</span>
                    <span className="font-semibold text-sm">{activeMembers.length} / {limits.users.toLocaleString()}</span>
                  </div>
                  <Progress value={userPercent} className="h-2" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Plano Atual</span>
                  <Badge className="bg-primary capitalize">{plan}</Badge>
                </div>
                <Button variant="outline" className="w-full gap-2 text-primary" onClick={() => navigate('/tenant/billing')}>
                  <Zap className="h-4 w-4" />Upgrade do Plano
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
