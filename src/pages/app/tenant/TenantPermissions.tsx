import { useState, useCallback, useMemo } from 'react';
import { TenantLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Shield, Users, UserCog, Building2, Search, Plus, ChevronRight, Check, X,
  Lock, Unlock, Eye, Pencil, Trash2, AlertTriangle, Crown, Loader2,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTenant } from '@/contexts/TenantContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import type { AppRole } from '@/types/roles';

// ── Role definitions ──
const ROLE_CONFIG: Record<string, { label: string; icon: any; color: string; description: string; permissions: { key: string; label: string; category: string }[] }> = {
  subscriber: {
    label: 'Assinante',
    icon: Users,
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    description: 'Acessa cursos, mentorias e marketplace',
    permissions: [
      { key: 'view_courses', label: 'Visualizar cursos', category: 'Conteúdo' },
      { key: 'enroll_courses', label: 'Matricular-se em cursos', category: 'Conteúdo' },
      { key: 'view_marketplace', label: 'Acessar marketplace', category: 'Marketplace' },
      { key: 'purchase_products', label: 'Comprar produtos', category: 'Marketplace' },
      { key: 'book_mentorship', label: 'Agendar mentorias', category: 'Mentorias' },
      { key: 'community_access', label: 'Acessar comunidade', category: 'Social' },
      { key: 'manage_profile', label: 'Gerenciar perfil', category: 'Conta' },
    ],
  },
  collaborator: {
    label: 'Colaborador / Criador',
    icon: UserCog,
    color: 'bg-primary/10 text-primary border-primary/20',
    description: 'Cria cursos, mentorias e conteúdo',
    permissions: [
      { key: 'create_courses', label: 'Criar cursos', category: 'Conteúdo' },
      { key: 'upload_videos', label: 'Upload de vídeos', category: 'Conteúdo' },
      { key: 'manage_students', label: 'Gerenciar alunos', category: 'Alunos' },
      { key: 'create_mentorship', label: 'Oferecer mentorias', category: 'Mentorias' },
      { key: 'schedule_lives', label: 'Agendar lives', category: 'Eventos' },
      { key: 'view_analytics', label: 'Ver analytics', category: 'Relatórios' },
      { key: 'view_earnings', label: 'Ver ganhos', category: 'Financeiro' },
      { key: 'manage_community', label: 'Moderar comunidade', category: 'Social' },
    ],
  },
  company: {
    label: 'Empresa',
    icon: Building2,
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    description: 'Vende produtos no marketplace',
    permissions: [
      { key: 'manage_products', label: 'Gerenciar produtos', category: 'Produtos' },
      { key: 'view_orders', label: 'Visualizar pedidos', category: 'Vendas' },
      { key: 'manage_inventory', label: 'Gerenciar estoque', category: 'Produtos' },
      { key: 'view_sales_analytics', label: 'Analytics de vendas', category: 'Relatórios' },
      { key: 'manage_promotions', label: 'Criar promoções', category: 'Marketing' },
      { key: 'export_reports', label: 'Exportar relatórios', category: 'Relatórios' },
      { key: 'manage_company_profile', label: 'Editar perfil empresa', category: 'Conta' },
    ],
  },
  tenant_admin: {
    label: 'Admin do Tenant',
    icon: Shield,
    color: 'bg-red-500/10 text-red-500 border-red-500/20',
    description: 'Controle total da organização',
    permissions: [
      { key: 'manage_users', label: 'Gerenciar usuários', category: 'Usuários' },
      { key: 'manage_roles', label: 'Atribuir roles', category: 'Permissões' },
      { key: 'manage_billing', label: 'Gerenciar faturamento', category: 'Financeiro' },
      { key: 'customize_branding', label: 'Personalizar branding', category: 'Plataforma' },
      { key: 'view_all_analytics', label: 'Todos os analytics', category: 'Relatórios' },
      { key: 'manage_notifications', label: 'Gerenciar notificações', category: 'Plataforma' },
      { key: 'export_data', label: 'Exportar dados', category: 'Relatórios' },
      { key: 'manage_integrations', label: 'Gerenciar integrações', category: 'Plataforma' },
    ],
  },
};

const ASSIGNABLE_ROLES: AppRole[] = ['subscriber', 'collaborator', 'company', 'tenant_admin'];

interface UserWithRoles {
  userId: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  roles: AppRole[];
  isActive: boolean;
  joinedAt: string;
}

export default function TenantPermissions() {
  const { currentTenant } = useTenant();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [showGrantModal, setShowGrantModal] = useState(false);
  const [grantRole, setGrantRole] = useState<AppRole>('subscriber');
  const [grantPermissions, setGrantPermissions] = useState<Record<string, boolean>>({});
  const [showRevokeConfirm, setShowRevokeConfirm] = useState<{ user: UserWithRoles; role: AppRole } | null>(null);

  // ── Fetch members with roles ──
  const { data: members = [], isLoading } = useQuery({
    queryKey: ['tenant-members-roles', currentTenant?.id],
    enabled: !!currentTenant,
    queryFn: async () => {
      if (!currentTenant) return [];

      // Get tenant members
      const { data: tmData, error: tmErr } = await supabase
        .from('tenant_members')
        .select('user_id, is_active, joined_at')
        .eq('tenant_id', currentTenant.id)
        .eq('is_active', true);
      if (tmErr) throw tmErr;
      if (!tmData?.length) return [];

      const userIds = tmData.map(m => m.user_id);

      // Get profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      // Get roles
      const { data: rolesData } = await supabase
        .from('user_roles')
        .select('user_id, role')
        .in('user_id', userIds);

      const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));
      const rolesMap = new Map<string, AppRole[]>();
      (rolesData || []).forEach(r => {
        const existing = rolesMap.get(r.user_id) || [];
        existing.push(r.role as AppRole);
        rolesMap.set(r.user_id, existing);
      });

      return tmData.map(m => {
        const prof = profileMap.get(m.user_id);
        return {
          userId: m.user_id,
          email: prof?.display_name || m.user_id.slice(0, 8),
          displayName: prof?.display_name || 'Sem nome',
          avatarUrl: prof?.avatar_url || null,
          roles: rolesMap.get(m.user_id) || ['subscriber'],
          isActive: m.is_active,
          joinedAt: m.joined_at,
        } as UserWithRoles;
      });
    },
  });

  // ── Grant role mutation ──
  const grantRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase.from('user_roles').insert({
        user_id: userId,
        role,
        tenant_id: currentTenant?.id,
        granted_by: user?.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-members-roles'] });
      toast({ title: 'Acesso concedido!', description: `Role atribuída com sucesso.` });
      setShowGrantModal(false);
      setSelectedUser(null);
    },
    onError: (err: any) => {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    },
  });

  // ── Revoke role mutation ──
  const revokeRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-members-roles'] });
      toast({ title: 'Acesso revogado', description: 'Role removida com sucesso.' });
      setShowRevokeConfirm(null);
    },
    onError: (err: any) => {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    },
  });

  // ── Filtered members ──
  const filtered = useMemo(() => {
    return members.filter(m => {
      const matchSearch = m.displayName.toLowerCase().includes(search.toLowerCase()) || m.userId.includes(search);
      const matchRole = roleFilter === 'all' || m.roles.includes(roleFilter as AppRole);
      return matchSearch && matchRole;
    });
  }, [members, search, roleFilter]);

  // ── Stats ──
  const stats = useMemo(() => {
    const roleCounts: Record<string, number> = {};
    members.forEach(m => m.roles.forEach(r => { roleCounts[r] = (roleCounts[r] || 0) + 1; }));
    return roleCounts;
  }, [members]);

  const openGrantModal = (member: UserWithRoles) => {
    setSelectedUser(member);
    // Default to a role they don't have yet
    const available = ASSIGNABLE_ROLES.filter(r => !member.roles.includes(r));
    setGrantRole(available[0] || 'subscriber');
    // Reset permissions to all enabled by default
    const perms: Record<string, boolean> = {};
    ROLE_CONFIG[available[0] || 'subscriber']?.permissions.forEach(p => { perms[p.key] = true; });
    setGrantPermissions(perms);
    setShowGrantModal(true);
  };

  const handleRoleChange = (role: AppRole) => {
    setGrantRole(role);
    const perms: Record<string, boolean> = {};
    ROLE_CONFIG[role]?.permissions.forEach(p => { perms[p.key] = true; });
    setGrantPermissions(perms);
  };

  return (
    <>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Gestão de Acessos
          </h1>
          <p className="text-muted-foreground">Gerencie quem tem acesso à plataforma e o que cada pessoa pode fazer.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {ASSIGNABLE_ROLES.map(role => {
            const cfg = ROLE_CONFIG[role];
            if (!cfg) return null;
            const Icon = cfg.icon;
            return (
              <Card key={role} className={`bg-card border-border/50 cursor-pointer transition-all hover:border-primary/30 ${roleFilter === role ? 'ring-1 ring-primary' : ''}`} onClick={() => setRoleFilter(roleFilter === role ? 'all' : role)}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center border ${cfg.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{stats[role] || 0}</p>
                    <p className="text-xs text-muted-foreground">{cfg.label}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Search + Filter */}
        <div className="flex gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por nome..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os acessos</SelectItem>
              {ASSIGNABLE_ROLES.map(r => (
                <SelectItem key={r} value={r}>{ROLE_CONFIG[r]?.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Members list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <Card className="bg-card border-border/50">
            <CardContent className="p-12 text-center">
              <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="font-medium">Nenhum membro encontrado</p>
              <p className="text-sm text-muted-foreground mt-1">Ajuste os filtros ou adicione membros ao tenant.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map(member => (
              <Card key={member.userId} className="bg-card border-border/50 hover:border-primary/20 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-11 w-11">
                      {member.avatarUrl ? (
                        <img src={member.avatarUrl} alt="" className="h-full w-full object-cover rounded-full" />
                      ) : (
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">
                          {member.displayName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      )}
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{member.displayName}</p>
                      <p className="text-xs text-muted-foreground font-mono">{member.userId.slice(0, 12)}...</p>
                    </div>

                    {/* Roles badges */}
                    <div className="flex gap-1.5 flex-wrap justify-end">
                      {member.roles.map(role => {
                        const cfg = ROLE_CONFIG[role];
                        if (!cfg) return <Badge key={role} variant="outline" className="text-[10px]">{role}</Badge>;
                        return (
                          <Badge key={role} variant="outline" className={`text-[10px] border ${cfg.color}`}>
                            <cfg.icon className="h-3 w-3 mr-1" />
                            {cfg.label}
                          </Badge>
                        );
                      })}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1 flex-shrink-0">
                      <Button variant="outline" size="sm" className="gap-1 text-xs" onClick={() => openGrantModal(member)}>
                        <Plus className="h-3.5 w-3.5" />Dar Acesso
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedUser(member)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Quick role management inline */}
                  {member.roles.length > 0 && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <Lock className="h-3 w-3" />
                      <span>Acessos ativos:</span>
                      {member.roles.map(role => {
                        const cfg = ROLE_CONFIG[role];
                        return (
                          <div key={role} className="flex items-center gap-1 bg-muted/30 rounded-md px-2 py-0.5">
                            <span>{cfg?.label || role}</span>
                            {role !== 'subscriber' && (
                              <button
                                onClick={() => setShowRevokeConfirm({ user: member, role })}
                                className="text-destructive hover:text-destructive/80 ml-1"
                                title="Revogar acesso"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* ── Grant Role Modal ── */}
      <Dialog open={showGrantModal} onOpenChange={setShowGrantModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Unlock className="h-5 w-5 text-primary" />
              Conceder Acesso
            </DialogTitle>
            <DialogDescription>
              Atribua uma role e defina permissões para <strong>{selectedUser?.displayName}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {/* User info */}
            {selectedUser && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {selectedUser.displayName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-sm">{selectedUser.displayName}</p>
                  <p className="text-xs text-muted-foreground">
                    Roles atuais: {selectedUser.roles.map(r => ROLE_CONFIG[r]?.label || r).join(', ')}
                  </p>
                </div>
              </div>
            )}

            {/* Role selector */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Tipo de Acesso</Label>
              <div className="grid grid-cols-2 gap-2">
                {ASSIGNABLE_ROLES.filter(r => !selectedUser?.roles.includes(r)).map(role => {
                  const cfg = ROLE_CONFIG[role];
                  if (!cfg) return null;
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role)}
                      className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-all ${
                        grantRole === role ? 'border-primary bg-primary/10' : 'border-border/50 hover:border-border'
                      }`}
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium">{cfg.label}</p>
                        <p className="text-[10px] text-muted-foreground">{cfg.description}</p>
                      </div>
                      {grantRole === role && <Check className="h-4 w-4 text-primary ml-auto" />}
                    </button>
                  );
                })}
              </div>
              {selectedUser?.roles.length === ASSIGNABLE_ROLES.length && (
                <p className="text-xs text-yellow-500 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> Este usuário já possui todas as roles disponíveis.
                </p>
              )}
            </div>

            {/* Permissions for selected role */}
            {ROLE_CONFIG[grantRole] && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Permissões de {ROLE_CONFIG[grantRole].label}</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-6"
                    onClick={() => {
                      const perms: Record<string, boolean> = {};
                      const allEnabled = Object.values(grantPermissions).every(v => v);
                      ROLE_CONFIG[grantRole].permissions.forEach(p => { perms[p.key] = !allEnabled; });
                      setGrantPermissions(perms);
                    }}
                  >
                    {Object.values(grantPermissions).every(v => v) ? 'Desmarcar tudo' : 'Marcar tudo'}
                  </Button>
                </div>
                <ScrollArea className="max-h-[200px]">
                  <div className="space-y-1">
                    {ROLE_CONFIG[grantRole].permissions.map(perm => (
                      <div key={perm.key} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/20 transition-colors">
                        <div>
                          <p className="text-xs font-medium">{perm.label}</p>
                          <p className="text-[10px] text-muted-foreground">{perm.category}</p>
                        </div>
                        <Switch
                          checked={grantPermissions[perm.key] ?? true}
                          onCheckedChange={v => setGrantPermissions(prev => ({ ...prev, [perm.key]: v }))}
                          className="scale-75"
                        />
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <p className="text-[10px] text-muted-foreground">
                  {Object.values(grantPermissions).filter(v => v).length} de {ROLE_CONFIG[grantRole].permissions.length} permissões selecionadas
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowGrantModal(false)}>Cancelar</Button>
            <Button
              onClick={() => selectedUser && grantRoleMutation.mutate({ userId: selectedUser.userId, role: grantRole })}
              disabled={grantRoleMutation.isPending || (selectedUser?.roles.includes(grantRole) ?? false)}
              className="gap-1"
            >
              {grantRoleMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Conceder Acesso
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Revoke Confirmation ── */}
      <Dialog open={!!showRevokeConfirm} onOpenChange={() => setShowRevokeConfirm(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Revogar Acesso
            </DialogTitle>
            <DialogDescription>
              Deseja remover o acesso <strong>{ROLE_CONFIG[showRevokeConfirm?.role || '']?.label}</strong> de{' '}
              <strong>{showRevokeConfirm?.user.displayName}</strong>?
              <br /><br />
              O usuário perderá todas as permissões associadas a esta role.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRevokeConfirm(null)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={() => showRevokeConfirm && revokeRoleMutation.mutate({ userId: showRevokeConfirm.user.userId, role: showRevokeConfirm.role })}
              disabled={revokeRoleMutation.isPending}
              className="gap-1"
            >
              {revokeRoleMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              Revogar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── User Detail Modal ── */}
      <Dialog open={!!selectedUser && !showGrantModal} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalhes de Acesso</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/10 text-primary">{selectedUser.displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{selectedUser.displayName}</p>
                  <p className="text-xs text-muted-foreground">Membro desde {new Date(selectedUser.joinedAt).toLocaleDateString('pt-BR')}</p>
                </div>
              </div>

              <Tabs defaultValue={selectedUser.roles[0] || 'subscriber'}>
                <TabsList className="w-full flex-wrap h-auto gap-1">
                  {selectedUser.roles.map(role => {
                    const cfg = ROLE_CONFIG[role];
                    return (
                      <TabsTrigger key={role} value={role} className="gap-1 text-xs">
                        {cfg && <cfg.icon className="h-3 w-3" />}
                        {cfg?.label || role}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>

                {selectedUser.roles.map(role => {
                  const cfg = ROLE_CONFIG[role];
                  if (!cfg) return null;
                  return (
                    <TabsContent key={role} value={role} className="space-y-3 mt-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{cfg.label}</p>
                          <p className="text-xs text-muted-foreground">{cfg.description}</p>
                        </div>
                        {role !== 'subscriber' && (
                          <Button variant="outline" size="sm" className="text-xs text-destructive" onClick={() => { setSelectedUser(null); setShowRevokeConfirm({ user: selectedUser, role }); }}>
                            <X className="h-3 w-3 mr-1" />Revogar
                          </Button>
                        )}
                      </div>
                      <div className="space-y-1">
                        {cfg.permissions.map(perm => (
                          <div key={perm.key} className="flex items-center gap-2 p-2 rounded-lg bg-muted/20">
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            <span className="text-xs">{perm.label}</span>
                            <Badge variant="outline" className="ml-auto text-[9px] px-1">{perm.category}</Badge>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                  );
                })}
              </Tabs>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setSelectedUser(null)}>Fechar</Button>
                <Button onClick={() => openGrantModal(selectedUser)} className="gap-1">
                  <Plus className="h-4 w-4" />Adicionar Acesso
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
