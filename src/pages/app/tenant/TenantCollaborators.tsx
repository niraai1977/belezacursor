import { useState } from 'react';
// Layout provided by TenantLayoutOutlet
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog';
import {
  UserCog, Search, UserPlus, CheckCircle, XCircle, Clock,
  BookOpen, MoreVertical, Mail, Loader2, Trash2, Eye, User, KeyRound, Copy, MessageCircle,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useTenant } from '@/contexts/TenantContext';

export default function TenantCollaborators() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentTenant } = useTenant();
  const [searchActive, setSearchActive] = useState('');
  const [searchPending, setSearchPending] = useState('');

  // Modals
  const [viewProfile, setViewProfile] = useState<any>(null);
  const [confirmRemove, setConfirmRemove] = useState<any>(null);
  const [confirmReject, setConfirmReject] = useState<any>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteStep, setInviteStep] = useState<'form' | 'result'>('form');
  const [inviteTempPassword, setInviteTempPassword] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);

  // Active collaborators
  const { data: collaborators = [], isLoading } = useQuery({
    queryKey: ['tenant-collaborators', currentTenant?.id],
    enabled: !!currentTenant?.id,
    queryFn: async () => {
      const { data: members } = await supabase
        .from('tenant_members')
        .select('user_id')
        .eq('tenant_id', currentTenant!.id)
        .eq('is_active', true);

      if (!members?.length) return [];
      const memberIds = members.map(m => m.user_id);

      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'collaborator')
        .in('user_id', memberIds);

      if (!roles?.length) return [];
      const ids = roles.map(r => r.user_id);

      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .in('user_id', ids);

      const { data: creatorProfiles } = await supabase
        .from('creator_profiles')
        .select('*')
        .in('user_id', ids);

      const { data: courses } = await supabase
        .from('courses')
        .select('creator_id')
        .in('creator_id', ids);

      return (profiles || []).map(p => ({
        ...p,
        courseCount: courses?.filter(c => c.creator_id === p.user_id).length || 0,
        creatorProfile: creatorProfiles?.find(cp => cp.user_id === p.user_id) || null,
      }));
    },
  });

  // Pending creator profiles
  const { data: pendingProfiles = [], isLoading: pendingLoading } = useQuery({
    queryKey: ['tenant-pending-creators', currentTenant?.id],
    enabled: !!currentTenant?.id,
    queryFn: async () => {
      const { data: members } = await supabase
        .from('tenant_members')
        .select('user_id')
        .eq('tenant_id', currentTenant!.id)
        .eq('is_active', true);

      if (!members?.length) return [];

      const memberIds = members.map((m) => m.user_id);

      const { data } = await supabase
        .from('creator_profiles')
        .select('*')
        .eq('is_verified', false)
        .in('user_id', memberIds)
        .order('created_at', { ascending: false });
      return data || [];
    },
  });

  // Approve
  const approveMutation = useMutation({
    mutationFn: async (profile: typeof pendingProfiles[0]) => {
      if (!currentTenant?.id) throw new Error('Tenant não identificado');

      const { error: updateError } = await supabase
        .from('creator_profiles')
        .update({ is_verified: true })
        .eq('id', profile.id);
      if (updateError) throw updateError;

      const { data: existingRole } = await supabase
        .from('user_roles')
        .select('id, tenant_id')
        .eq('user_id', profile.user_id)
        .eq('role', 'collaborator')
        .maybeSingle();

      if (!existingRole) {
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({ user_id: profile.user_id, role: 'collaborator' as const, tenant_id: currentTenant.id });
        if (roleError) throw roleError;
      } else if (!existingRole.tenant_id) {
        const { error: roleUpdateError } = await supabase
          .from('user_roles')
          .update({ tenant_id: currentTenant.id })
          .eq('id', existingRole.id);
        if (roleUpdateError) throw roleUpdateError;
      }

      const { data: existingMember } = await supabase
        .from('tenant_members')
        .select('id')
        .eq('tenant_id', currentTenant.id)
        .eq('user_id', profile.user_id)
        .maybeSingle();

      if (!existingMember) {
        const { error: memberError } = await supabase
          .from('tenant_members')
          .insert({ tenant_id: currentTenant.id, user_id: profile.user_id, is_active: true });
        if (memberError) throw memberError;
      } else {
        const { error: memberUpdateError } = await supabase
          .from('tenant_members')
          .update({ is_active: true })
          .eq('id', existingMember.id);
        if (memberUpdateError) throw memberUpdateError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-collaborators', currentTenant?.id] });
      queryClient.invalidateQueries({ queryKey: ['tenant-pending-creators', currentTenant?.id] });
      queryClient.invalidateQueries({ queryKey: ['tenant-users', currentTenant?.id] });
      queryClient.invalidateQueries({ queryKey: ['tenant-pending-creators-count', currentTenant?.id] });
      toast({ title: 'Colaborador aprovado', description: 'O perfil foi verificado e a role atribuída.' });
    },
    onError: (err: any) => {
      toast({ title: 'Erro ao aprovar', description: err.message, variant: 'destructive' });
    },
  });

  // Reject
  const rejectMutation = useMutation({
    mutationFn: async (profileId: string) => {
      const { error } = await supabase
        .from('creator_profiles')
        .delete()
        .eq('id', profileId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-pending-creators', currentTenant?.id] });
      queryClient.invalidateQueries({ queryKey: ['tenant-pending-creators-count', currentTenant?.id] });
      setConfirmReject(null);
      toast({ title: 'Solicitação rejeitada', description: 'O perfil de criador foi removido.' });
    },
    onError: (err: any) => {
      toast({ title: 'Erro ao rejeitar', description: err.message, variant: 'destructive' });
    },
  });

  // Remove active collaborator
  const removeMutation = useMutation({
    mutationFn: async (userId: string) => {
      if (!currentTenant?.id) throw new Error('Tenant não identificado');

      const { error: roleError } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', 'collaborator')
        .eq('tenant_id', currentTenant.id);
      if (roleError) throw roleError;

      const { error: profileError } = await supabase
        .from('creator_profiles')
        .update({ is_verified: false })
        .eq('user_id', userId);
      if (profileError) throw profileError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-collaborators', currentTenant?.id] });
      queryClient.invalidateQueries({ queryKey: ['tenant-pending-creators', currentTenant?.id] });
      queryClient.invalidateQueries({ queryKey: ['tenant-users', currentTenant?.id] });
      queryClient.invalidateQueries({ queryKey: ['tenant-pending-creators-count', currentTenant?.id] });
      setConfirmRemove(null);
      toast({ title: 'Colaborador removido', description: 'A role foi revogada.' });
    },
    onError: (err: any) => {
      toast({ title: 'Erro ao remover', description: err.message, variant: 'destructive' });
    },
  });

  const filteredCollaborators = collaborators.filter(c =>
    (c.display_name || '').toLowerCase().includes(searchActive.toLowerCase())
  );

  const filteredPending = pendingProfiles.filter(p =>
    p.full_name.toLowerCase().includes(searchPending.toLowerCase()) ||
    (p.specialties || []).join(' ').toLowerCase().includes(searchPending.toLowerCase())
  );

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Colaboradores</h1>
            <p className="text-muted-foreground">Gerencie criadores de conteúdo e instrutores.</p>
          </div>
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700" onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" />Convidar Colaborador
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: collaborators.length, icon: UserCog },
            { label: 'Ativos', value: collaborators.length, icon: CheckCircle },
            { label: 'Pendentes', value: pendingProfiles.length, icon: Clock },
            { label: 'Cursos Criados', value: collaborators.reduce((sum, c) => sum + c.courseCount, 0), icon: BookOpen },
          ].map(s => (
            <Card key={s.label} className="bg-card border-border/50">
              <CardContent className="flex items-center gap-3 p-5">
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <s.icon className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="active" className="space-y-4">
          <TabsList>
            <TabsTrigger value="active">Ativos ({collaborators.length})</TabsTrigger>
            <TabsTrigger value="pending">Pendentes ({pendingProfiles.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar colaborador..." className="pl-9" value={searchActive} onChange={e => setSearchActive(e.target.value)} />
            </div>
            <Card className="bg-card border-border/50">
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-8 text-center text-muted-foreground">Carregando...</div>
                ) : filteredCollaborators.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">Nenhum colaborador encontrado</div>
                ) : (
                  <div className="divide-y divide-border/30">
                    {filteredCollaborators.map(collab => (
                      <div key={collab.id} className="flex items-center justify-between p-4 hover:bg-muted/20 transition-colors">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {(collab.display_name || '?').charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{collab.display_name || 'Sem nome'}</p>
                            <p className="text-xs text-muted-foreground">
                              {collab.creatorProfile?.specialties?.join(', ') || collab.bio || 'Sem bio'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <BookOpen className="h-4 w-4" />{collab.courseCount} cursos
                          </div>
                          <Badge className="bg-green-500/10 text-green-500" variant="outline">Ativo</Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setViewProfile(collab)}>
                                <Eye className="h-4 w-4 mr-2" />Ver Perfil
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => setConfirmRemove(collab)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />Remover
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar solicitação..." className="pl-9" value={searchPending} onChange={e => setSearchPending(e.target.value)} />
            </div>
            <Card className="bg-card border-border/50">
              <CardContent className="p-0">
                {pendingLoading ? (
                  <div className="p-8 text-center text-muted-foreground">Carregando...</div>
                ) : filteredPending.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">Nenhuma solicitação pendente</div>
                ) : (
                  <div className="divide-y divide-border/30">
                    {filteredPending.map(req => (
                      <div key={req.id} className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-yellow-500/10 text-yellow-500">
                              {req.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{req.full_name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(req.specialties || []).join(', ') || 'Sem especialidade'}
                              {req.experience_years ? ` · ${req.experience_years} anos` : ''}
                            </p>
                            {req.phone && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <Mail className="h-3 w-3" />{req.phone}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground mr-2">
                            <Clock className="h-3 w-3 inline mr-1" />
                            {new Date(req.created_at).toLocaleDateString('pt-BR')}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setViewProfile(req)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-500 border-green-500/30 hover:bg-green-500/10 gap-1"
                            onClick={() => approveMutation.mutate(req)}
                            disabled={approveMutation.isPending}
                          >
                            {approveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                            Aprovar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-500 border-red-500/30 hover:bg-red-500/10"
                            onClick={() => setConfirmReject(req)}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* View Profile Dialog */}
      <Dialog open={!!viewProfile} onOpenChange={open => { if (!open) setViewProfile(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Perfil do Colaborador
            </DialogTitle>
          </DialogHeader>
          {viewProfile && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-primary/10 text-primary text-xl">
                    {(viewProfile.full_name || viewProfile.display_name || '?').charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-lg">{viewProfile.full_name || viewProfile.display_name || 'Sem nome'}</h3>
                  {viewProfile.specialties?.length > 0 && (
                    <div className="flex gap-1 flex-wrap mt-1">
                      {viewProfile.specialties.map((s: string) => (
                        <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {viewProfile.experience_years != null && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Experiência</Label>
                    <p>{viewProfile.experience_years} anos</p>
                  </div>
                )}
                {viewProfile.phone && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Telefone</Label>
                    <p>{viewProfile.phone}</p>
                  </div>
                )}
                {viewProfile.cpf && (
                  <div>
                    <Label className="text-xs text-muted-foreground">CPF</Label>
                    <p>{viewProfile.cpf}</p>
                  </div>
                )}
                {viewProfile.instagram_url && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Instagram</Label>
                    <p className="text-primary">{viewProfile.instagram_url}</p>
                  </div>
                )}
                {viewProfile.youtube_url && (
                  <div>
                    <Label className="text-xs text-muted-foreground">YouTube</Label>
                    <p className="text-primary">{viewProfile.youtube_url}</p>
                  </div>
                )}
                {viewProfile.website_url && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Website</Label>
                    <p className="text-primary">{viewProfile.website_url}</p>
                  </div>
                )}
              </div>

              {(viewProfile.bio || viewProfile.experience_description) && (
                <div>
                  <Label className="text-xs text-muted-foreground">Bio / Experiência</Label>
                  <p className="text-sm mt-1">{viewProfile.bio || viewProfile.experience_description}</p>
                </div>
              )}

              {viewProfile.certifications?.length > 0 && (
                <div>
                  <Label className="text-xs text-muted-foreground">Certificações</Label>
                  <div className="flex gap-1 flex-wrap mt-1">
                    {viewProfile.certifications.map((c: string) => (
                      <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {viewProfile.courseCount != null && (
                <div className="flex items-center gap-2 text-sm">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span>{viewProfile.courseCount} cursos criados</span>
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                Cadastro: {new Date(viewProfile.created_at).toLocaleDateString('pt-BR')}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewProfile(null)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Remove */}
      <AlertDialog open={!!confirmRemove} onOpenChange={open => { if (!open) setConfirmRemove(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover colaborador</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover <span className="font-semibold">{confirmRemove?.display_name}</span> como colaborador?
              A role será revogada e o perfil voltará ao status não verificado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => removeMutation.mutate(confirmRemove.user_id)}
              disabled={removeMutation.isPending}
            >
              {removeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Trash2 className="h-4 w-4 mr-1" />}
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Reject */}
      <AlertDialog open={!!confirmReject} onOpenChange={open => { if (!open) setConfirmReject(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rejeitar solicitação</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja rejeitar a solicitação de <span className="font-semibold">{confirmReject?.full_name}</span>?
              O perfil de criador será excluído permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => rejectMutation.mutate(confirmReject.id)}
              disabled={rejectMutation.isPending}
            >
              {rejectMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <XCircle className="h-4 w-4 mr-1" />}
              Rejeitar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={inviteOpen} onOpenChange={open => {
        if (!open) {
          setInviteOpen(false);
          setInviteStep('form');
          setInviteEmail('');
          setInviteTempPassword('');
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Convidar Colaborador</DialogTitle>
            <DialogDescription>
              {inviteStep === 'form'
                ? 'Informe o e-mail do colaborador. Uma senha temporária será gerada automaticamente.'
                : 'Senha temporária gerada! Envie as instruções ao colaborador.'}
            </DialogDescription>
          </DialogHeader>

          {inviteStep === 'form' ? (
            <div className="space-y-4 py-2">
              <div>
                <Label className="text-sm">E-mail do Colaborador</Label>
                <Input
                  type="email"
                  placeholder="colaborador@email.com"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div className="rounded-lg border border-border/50 p-3 bg-muted/20 text-xs text-muted-foreground space-y-1">
                <p>📋 <strong>O que acontece:</strong></p>
                <p>1. Uma conta será criada com senha temporária</p>
                <p>2. O colaborador deverá trocar a senha no primeiro login</p>
                <p>3. Você poderá enviar as instruções via WhatsApp</p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancelar</Button>
                <Button
                  disabled={!inviteEmail || inviteLoading}
                  onClick={async () => {
                    if (!inviteEmail || !currentTenant?.id) return;
                    setInviteLoading(true);
                    try {
                      const { data: inviteResult, error: inviteError } = await supabase.functions.invoke('tenant-user-management', {
                        body: {
                          action: 'invite_collaborator',
                          tenant_id: currentTenant.id,
                          email: inviteEmail,
                        },
                      });

                      if (inviteError) throw inviteError;
                      if (inviteResult?.error) throw new Error(inviteResult.error);

                      setInviteTempPassword(inviteResult.temp_password || '');
                      setInviteStep('result');
                      queryClient.invalidateQueries({ queryKey: ['tenant-users', currentTenant.id] });
                      queryClient.invalidateQueries({ queryKey: ['tenant-pending-creators-count', currentTenant.id] });
                      queryClient.invalidateQueries({ queryKey: ['tenant-collaborators', currentTenant.id] });
                      queryClient.invalidateQueries({ queryKey: ['tenant-pending-creators', currentTenant.id] });
                    } catch (err: any) {
                      toast({ title: 'Erro ao convidar', description: err.message, variant: 'destructive' });
                    } finally {
                      setInviteLoading(false);
                    }
                  }}
                  className="gap-1"
                >
                  {inviteLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  Gerar Convite
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border border-border/50 p-4 bg-muted/20">
                <p className="text-xs text-muted-foreground mb-1">E-mail</p>
                <p className="font-medium text-sm">{inviteEmail}</p>
              </div>
              <div className="rounded-lg border border-border/50 p-4 bg-muted/20">
                <p className="text-xs text-muted-foreground mb-1">Senha Temporária</p>
                <div className="flex items-center gap-2">
                  <Input value={inviteTempPassword} readOnly className="font-mono text-lg font-bold" />
                  <Button variant="outline" size="icon" onClick={() => {
                    navigator.clipboard.writeText(inviteTempPassword);
                    toast({ title: 'Senha copiada!' });
                  }}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="rounded-lg border border-yellow-500/30 p-3 bg-yellow-500/5">
                <p className="text-sm text-yellow-600 font-medium">⚠️ Regra obrigatória</p>
                <p className="text-xs text-muted-foreground mt-1">
                  O colaborador será <strong>obrigado a trocar a senha</strong> no primeiro login.
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    const message = encodeURIComponent(
                      `🎓 *Convite BeautyStream*\n\n` +
                      `Olá! Você foi convidado(a) como colaborador(a) na plataforma BeautyStream.\n\n` +
                      `📧 *E-mail:* ${inviteEmail}\n` +
                      `🔑 *Senha temporária:* ${inviteTempPassword}\n\n` +
                      `📌 *Instruções:*\n` +
                      `1. Acesse: ${window.location.origin}/auth\n` +
                      `2. Faça login com o e-mail e senha acima\n` +
                      `3. Troque a senha imediatamente (obrigatório)\n` +
                      `4. Preencha seu perfil de criador\n\n` +
                      `Qualquer dúvida, entre em contato com o administrador.`
                    );
                    window.open(`https://wa.me/?text=${message}`, '_blank');
                  }}
                >
                  <MessageCircle className="h-4 w-4" />
                  Enviar via WhatsApp
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    const text = `E-mail: ${inviteEmail}\nSenha temporária: ${inviteTempPassword}\nAcesse: ${window.location.origin}/auth`;
                    navigator.clipboard.writeText(text);
                    toast({ title: 'Instruções copiadas!' });
                  }}
                >
                  <Copy className="h-4 w-4" />
                  Copiar Tudo
                </Button>
              </div>

              <DialogFooter>
                <Button onClick={() => {
                  setInviteOpen(false);
                  setInviteStep('form');
                  setInviteEmail('');
                  setInviteTempPassword('');
                }}>Fechar</Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
