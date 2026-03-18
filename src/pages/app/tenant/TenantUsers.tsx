import { useState } from 'react';
// Layout provided by TenantLayoutOutlet
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Users, Search, MoreVertical, UserPlus, Filter, Download,
  CheckCircle, Clock, Mail, Shield, Loader2, Trash2, KeyRound, XCircle, Copy, Eye,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useTenant } from '@/contexts/TenantContext';

type AppRole = 'super_admin' | 'developer_admin' | 'tenant_admin' | 'collaborator' | 'company' | 'subscriber';

const ALL_ROLES: { value: AppRole; label: string }[] = [
  { value: 'subscriber', label: 'Assinante' },
  { value: 'collaborator', label: 'Colaborador' },
  { value: 'company', label: 'Empresa' },
  { value: 'tenant_admin', label: 'Admin do Tenant' },
];

const roleLabels: Record<string, { label: string; className: string }> = {
  subscriber: { label: 'Assinante', className: 'bg-muted text-muted-foreground' },
  collaborator: { label: 'Colaborador', className: 'bg-primary/10 text-primary' },
  company: { label: 'Empresa', className: 'bg-purple-500/10 text-purple-500' },
  tenant_admin: { label: 'Admin', className: 'bg-red-500/10 text-red-500' },
  super_admin: { label: 'Super Admin', className: 'bg-orange-500/10 text-orange-500' },
};

interface TenantUser {
  user_id: string;
  display_name: string;
  email: string;
  phone: string;
  avatar_url: string;
  roles: string[];
  is_active: boolean;
  joined_at: string;
  created_at: string;
  must_change_password: boolean;
}

export default function TenantUsers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentTenant } = useTenant();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Modals
  const [editRolesUser, setEditRolesUser] = useState<TenantUser | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<AppRole[]>([]);
  const [deactivateUser, setDeactivateUser] = useState<TenantUser | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [resetPasswordUser, setResetPasswordUser] = useState<TenantUser | null>(null);
  const [tempPasswordResult, setTempPasswordResult] = useState<string | null>(null);
  const [viewUser, setViewUser] = useState<TenantUser | null>(null);

  // Fetch users via edge function (includes emails from auth)
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['tenant-users', currentTenant?.id],
    enabled: !!currentTenant?.id,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('tenant-user-management', {
        body: { action: 'list_users', tenant_id: currentTenant!.id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return (data?.users || []) as TenantUser[];
    },
  });

  // Edit roles mutation
  const editRolesMutation = useMutation({
    mutationFn: async ({ userId, newRoles }: { userId: string; newRoles: AppRole[] }) => {
      const { data: currentRoles } = await supabase
        .from('user_roles')
        .select('id, role')
        .eq('user_id', userId);

      const currentRoleNames = (currentRoles || []).map(r => r.role);
      const toAdd = newRoles.filter(r => !currentRoleNames.includes(r));
      const toRemove = (currentRoles || []).filter(
        r => !newRoles.includes(r.role as AppRole) && !['super_admin', 'developer_admin'].includes(r.role)
      );

      if (toAdd.length > 0) {
        const { error } = await supabase
          .from('user_roles')
          .insert(toAdd.map(role => ({ user_id: userId, role })));
        if (error) throw error;
      }
      if (toRemove.length > 0) {
        const { error } = await supabase
          .from('user_roles')
          .delete()
          .in('id', toRemove.map(r => r.id));
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-users'] });
      setEditRolesUser(null);
      toast({ title: 'Permissões atualizadas', description: 'As roles do usuário foram alteradas.' });
    },
    onError: (err: any) => {
      toast({ title: 'Erro ao atualizar roles', description: err.message, variant: 'destructive' });
    },
  });

  // Deactivate mutation via edge function
  const deactivateMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke('tenant-user-management', {
        body: { action: 'deactivate_user', user_id: userId, tenant_id: currentTenant!.id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-users'] });
      setDeactivateUser(null);
      toast({ title: 'Usuário desativado', description: 'Todas as permissões foram removidas.' });
    },
    onError: (err: any) => {
      toast({ title: 'Erro ao desativar', description: err.message, variant: 'destructive' });
    },
  });

  // Password reset mutation via edge function
  const resetPasswordMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke('tenant-user-management', {
        body: { action: 'reset_password', user_id: userId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data.temp_password as string;
    },
    onSuccess: (tempPassword) => {
      setTempPasswordResult(tempPassword);
      queryClient.invalidateQueries({ queryKey: ['tenant-users'] });
      toast({ title: 'Senha temporária gerada', description: 'Copie e envie ao usuário.' });
    },
    onError: (err: any) => {
      toast({ title: 'Erro ao resetar senha', description: err.message, variant: 'destructive' });
    },
  });

  const openEditRoles = (user: TenantUser) => {
    setEditRolesUser(user);
    const manageable = user.roles.filter((r: string) => ALL_ROLES.some(ar => ar.value === r));
    setSelectedRoles(manageable.length > 0 ? manageable as AppRole[] : ['subscriber']);
  };

  const toggleRole = (role: AppRole) => {
    setSelectedRoles(prev =>
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    );
  };

  // Export CSV
  const exportCSV = () => {
    const headers = ['Nome', 'E-mail', 'Telefone', 'Função', 'Cadastro', 'Status'];
    const rows = filtered.map(u => [
      u.display_name || 'Sem nome',
      u.email || '-',
      u.phone || '-',
      u.roles.map((r: string) => roleLabels[r]?.label || r).join(', '),
      new Date(u.created_at).toLocaleDateString('pt-BR'),
      u.is_active ? 'Ativo' : 'Inativo',
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'usuarios.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Exportação concluída' });
  };

  const filtered = users.filter(u => {
    const matchesSearch = !search ||
      u.display_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.roles.includes(roleFilter);
    return matchesSearch && matchesRole;
  });

  const collaboratorsCount = users.filter(u => u.roles.includes('collaborator')).length;
  const companiesCount = users.filter(u => u.roles.includes('company')).length;
  const subscribersCount = users.filter(u => u.roles.includes('subscriber')).length;

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Usuários</h1>
            <p className="text-muted-foreground">Gerencie todos os usuários da plataforma.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={exportCSV}><Download className="h-4 w-4" />Exportar</Button>
            <Button className="gap-2 bg-primary hover:bg-primary/90" onClick={() => setInviteOpen(true)}>
              <UserPlus className="h-4 w-4" />Convidar
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total de Usuários', value: users.length, icon: Users, color: 'text-primary bg-primary/10' },
            { label: 'Colaboradores', value: collaboratorsCount, icon: CheckCircle, color: 'text-green-500 bg-green-500/10' },
            { label: 'Empresas', value: companiesCount, icon: Clock, color: 'text-purple-500 bg-purple-500/10' },
            { label: 'Assinantes', value: subscribersCount, icon: Users, color: 'text-blue-500 bg-blue-500/10' },
          ].map(s => (
            <Card key={s.label} className="bg-card border-border/50">
              <CardContent className="flex items-center gap-3 p-5">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por nome, e-mail ou telefone..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[180px]"><Filter className="h-4 w-4 mr-2" /><SelectValue placeholder="Filtrar por role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="subscriber">Assinantes</SelectItem>
              <SelectItem value="collaborator">Colaboradores</SelectItem>
              <SelectItem value="company">Empresas</SelectItem>
              <SelectItem value="tenant_admin">Admins</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Users Table */}
        <Card className="bg-card border-border/50">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Usuário</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">E-mail</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Contato</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Função</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Cadastro</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-right p-4 text-sm font-medium text-muted-foreground">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={7} className="p-8 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />Carregando...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">Nenhum usuário encontrado</td></tr>
                  ) : filtered.map(user => (
                    <tr key={user.user_id} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={user.avatar_url || undefined} />
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {(user.display_name || '?').charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{user.display_name || 'Sem nome'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate max-w-[200px]">{user.email || 'Sem e-mail'}</span>
                        </p>
                      </td>
                      <td className="p-4">
                        {user.phone ? (
                          <p className="text-sm text-muted-foreground">{user.phone}</p>
                        ) : (
                          <p className="text-xs text-muted-foreground italic">Sem contato</p>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-1 flex-wrap">
                          {user.roles.filter(r => r !== 'developer_admin').map((role: string) => {
                            const config = roleLabels[role] || { label: role, className: 'bg-muted' };
                            return <Badge key={role} variant="outline" className={config.className}>{config.label}</Badge>;
                          })}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="p-4">
                        <Badge
                          className={user.is_active
                            ? 'bg-green-500/10 text-green-500 border-green-500/30'
                            : 'bg-destructive/10 text-destructive border-destructive/30'}
                          variant="outline"
                        >
                          {user.is_active ? 'Ativo' : 'Inativo'}
                        </Badge>
                        {user.must_change_password && (
                          <Badge variant="outline" className="ml-1 bg-yellow-500/10 text-yellow-600 border-yellow-500/30 text-[10px]">
                            Senha temp.
                          </Badge>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setViewUser(user)}>
                              <Eye className="h-4 w-4 mr-2" />Ver Detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEditRoles(user)}>
                              <Shield className="h-4 w-4 mr-2" />Editar Permissões
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              setResetPasswordUser(user);
                              setTempPasswordResult(null);
                            }}>
                              <KeyRound className="h-4 w-4 mr-2" />Reset de Senha
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeactivateUser(user)}
                            >
                              <XCircle className="h-4 w-4 mr-2" />Desativar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View User Details Dialog */}
      <Dialog open={!!viewUser} onOpenChange={open => { if (!open) setViewUser(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detalhes do Usuário</DialogTitle>
          </DialogHeader>
          {viewUser && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={viewUser.avatar_url || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary text-lg">
                    {(viewUser.display_name || '?').charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-lg">{viewUser.display_name}</p>
                  <p className="text-sm text-muted-foreground">{viewUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Telefone</p>
                  <p className="font-medium">{viewUser.phone || 'Não informado'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Status</p>
                  <Badge
                    className={viewUser.is_active
                      ? 'bg-green-500/10 text-green-500 border-green-500/30'
                      : 'bg-destructive/10 text-destructive border-destructive/30'}
                    variant="outline"
                  >
                    {viewUser.is_active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Cadastro</p>
                  <p className="font-medium">{new Date(viewUser.created_at).toLocaleDateString('pt-BR')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Ingresso no Tenant</p>
                  <p className="font-medium">{new Date(viewUser.joined_at).toLocaleDateString('pt-BR')}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground text-xs mb-1">Funções</p>
                  <div className="flex gap-1 flex-wrap">
                    {viewUser.roles.filter(r => r !== 'developer_admin').map((role: string) => {
                      const config = roleLabels[role] || { label: role, className: 'bg-muted' };
                      return <Badge key={role} variant="outline" className={config.className}>{config.label}</Badge>;
                    })}
                  </div>
                </div>
                {viewUser.must_change_password && (
                  <div className="col-span-2">
                    <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
                      ⚠️ Usuário precisa alterar a senha no próximo login
                    </Badge>
                  </div>
                )}
              </div>
              <div className="text-xs text-muted-foreground font-mono">
                ID: {viewUser.user_id}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewUser(null)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Roles Dialog */}
      <Dialog open={!!editRolesUser} onOpenChange={open => { if (!open) setEditRolesUser(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Permissões</DialogTitle>
            <DialogDescription>
              Altere as roles de <span className="font-semibold">{editRolesUser?.display_name || 'usuário'}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {ALL_ROLES.map(role => (
              <div key={role.value} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30">
                <Checkbox
                  id={`role-${role.value}`}
                  checked={selectedRoles.includes(role.value)}
                  onCheckedChange={() => toggleRole(role.value)}
                />
                <Label htmlFor={`role-${role.value}`} className="flex-1 cursor-pointer">
                  <span className="font-medium text-sm">{role.label}</span>
                </Label>
                <Badge variant="outline" className={roleLabels[role.value]?.className || 'bg-muted'}>
                  {role.label}
                </Badge>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditRolesUser(null)}>Cancelar</Button>
            <Button
              onClick={() => editRolesMutation.mutate({ userId: editRolesUser!.user_id, newRoles: selectedRoles })}
              disabled={editRolesMutation.isPending || selectedRoles.length === 0}
            >
              {editRolesMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate Confirmation */}
      <AlertDialog open={!!deactivateUser} onOpenChange={open => { if (!open) setDeactivateUser(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desativar usuário</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja desativar <span className="font-semibold">{deactivateUser?.display_name || 'este usuário'}</span> ({deactivateUser?.email})?
              Todas as permissões serão removidas e o acesso ao tenant será revogado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => deactivateMutation.mutate(deactivateUser!.user_id)}
              disabled={deactivateMutation.isPending}
            >
              {deactivateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Trash2 className="h-4 w-4 mr-1" />}
              Desativar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset Password Dialog */}
      <Dialog open={!!resetPasswordUser} onOpenChange={open => { if (!open) { setResetPasswordUser(null); setTempPasswordResult(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Redefinir Senha</DialogTitle>
            <DialogDescription>
              {!tempPasswordResult
                ? <>Gerar uma senha temporária para <span className="font-semibold">{resetPasswordUser?.display_name}</span> ({resetPasswordUser?.email}). O usuário será obrigado a alterar a senha no próximo login.</>
                : 'Senha temporária gerada com sucesso! Copie e envie ao usuário.'
              }
            </DialogDescription>
          </DialogHeader>

          {tempPasswordResult ? (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border border-border/50 p-4 bg-muted/20">
                <p className="text-xs text-muted-foreground mb-2">Senha Temporária:</p>
                <div className="flex items-center gap-2">
                  <Input value={tempPasswordResult} readOnly className="font-mono text-lg font-bold" />
                  <Button variant="outline" size="icon" onClick={() => {
                    navigator.clipboard.writeText(tempPasswordResult);
                    toast({ title: 'Senha copiada!' });
                  }}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="rounded-lg border border-yellow-500/30 p-3 bg-yellow-500/5">
                <p className="text-sm text-yellow-600 font-medium">⚠️ Regra obrigatória</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Ao fazer login com esta senha temporária, o usuário será <strong>obrigado a criar uma nova senha</strong> antes de continuar usando a plataforma.
                </p>
              </div>
            </div>
          ) : null}

          <DialogFooter>
            {!tempPasswordResult ? (
              <>
                <Button variant="outline" onClick={() => { setResetPasswordUser(null); setTempPasswordResult(null); }}>Cancelar</Button>
                <Button
                  onClick={() => resetPasswordMutation.mutate(resetPasswordUser!.user_id)}
                  disabled={resetPasswordMutation.isPending}
                  className="gap-1"
                >
                  {resetPasswordMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  Gerar Senha Temporária
                </Button>
              </>
            ) : (
              <Button onClick={() => { setResetPasswordUser(null); setTempPasswordResult(null); }}>Fechar</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invite Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convidar Usuário</DialogTitle>
            <DialogDescription>
              Compartilhe o link de cadastro com novos usuários. Após o registro, gerencie suas permissões aqui.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-lg border border-border/50 p-4 bg-muted/20">
              <p className="text-sm text-muted-foreground">
                📋 <strong>Como convidar:</strong> Compartilhe o link abaixo. Após o cadastro, o usuário aparecerá nesta lista.
              </p>
              <div className="mt-3">
                <Label className="text-xs">Link de Cadastro</Label>
                <div className="flex gap-2 mt-1">
                  <Input value={`${window.location.origin}/auth`} readOnly className="text-xs" />
                  <Button variant="outline" size="sm" onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/auth`);
                    toast({ title: 'Link copiado!' });
                  }}>
                    Copiar
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
