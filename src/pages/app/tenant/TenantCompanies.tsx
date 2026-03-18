import { useState } from 'react';
import { TenantLayout } from '@/components/layouts';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Building2, Search, Plus, Package, DollarSign, Star, MoreVertical, Globe, Phone, CheckCircle, Pencil, Trash2, Eye,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { CompanyFormModal, type CompanyFormData } from '@/components/tenant/CompanyFormModal';
import { CompanyDetailModal } from '@/components/tenant/CompanyDetailModal';

export default function TenantCompanies() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editCompany, setEditCompany] = useState<any>(null);
  const [detailCompany, setDetailCompany] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ['tenant-companies'],
    queryFn: async () => {
      const { data } = await supabase
        .from('company_profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (!data) return [];
      const companyIds = data.map(c => c.id);
      const { data: products } = await supabase
        .from('products')
        .select('company_id')
        .in('company_id', companyIds);
      return data.map(c => ({
        ...c,
        productCount: products?.filter(p => p.company_id === c.id).length || 0,
      }));
    },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: CompanyFormData) => {
      if (!user) throw new Error('Não autenticado');
      const { error } = await supabase.from('company_profiles').insert({
        ...formData,
        user_id: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-companies'] });
      setCreateOpen(false);
      toast({ title: 'Empresa cadastrada', description: 'A empresa foi registrada com sucesso.' });
    },
    onError: (err: any) => toast({ title: 'Erro', description: err.message, variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CompanyFormData }) => {
      const { error } = await supabase.from('company_profiles').update(data).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-companies'] });
      setEditCompany(null);
      toast({ title: 'Empresa atualizada', description: 'As alterações foram salvas.' });
    },
    onError: (err: any) => toast({ title: 'Erro', description: err.message, variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('company_profiles').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-companies'] });
      setDeleteTarget(null);
      toast({ title: 'Empresa removida', description: 'A empresa foi excluída.' });
    },
    onError: (err: any) => toast({ title: 'Erro', description: err.message, variant: 'destructive' }),
  });

  const toggleVerifyMutation = useMutation({
    mutationFn: async ({ id, verify }: { id: string; verify: boolean }) => {
      const { error } = await supabase.from('company_profiles').update({ is_verified: verify }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_, { verify }) => {
      queryClient.invalidateQueries({ queryKey: ['tenant-companies'] });
      toast({ title: verify ? 'Empresa verificada' : 'Verificação removida' });
    },
    onError: (err: any) => toast({ title: 'Erro', description: err.message, variant: 'destructive' }),
  });

  const verified = companies.filter(c => c.is_verified);
  const pending = companies.filter(c => !c.is_verified);

  const filterCompanies = (list: typeof companies) =>
    list.filter(c =>
      (c.company_name + (c.trade_name || '') + (c.segment || '')).toLowerCase().includes(search.toLowerCase())
    );

  const toFormData = (c: any): CompanyFormData => ({
    company_name: c.company_name || '',
    trade_name: c.trade_name || '',
    cnpj: c.cnpj || '',
    responsible_name: c.responsible_name || '',
    responsible_phone: c.responsible_phone || '',
    commercial_phone: c.commercial_phone || '',
    segment: c.segment || '',
    website_url: c.website_url || '',
    address_street: c.address_street || '',
    address_number: c.address_number || '',
    address_complement: c.address_complement || '',
    address_neighborhood: c.address_neighborhood || '',
    address_city: c.address_city || '',
    address_state: c.address_state || '',
    address_zip: c.address_zip || '',
  });

  const CompanyCard = ({ company }: { company: typeof companies[0] }) => (
    <Card className="bg-card border-border/50 hover:border-primary/30 transition-colors">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                {company.company_name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{company.trade_name || company.company_name}</p>
              <p className="text-xs text-muted-foreground">{company.segment || 'Sem segmento'}</p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setDetailCompany(company)}>
                <Eye className="h-4 w-4 mr-2" />Ver Detalhes
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setEditCompany(company)}>
                <Pencil className="h-4 w-4 mr-2" />Editar
              </DropdownMenuItem>
              {company.is_verified ? (
                <DropdownMenuItem className="text-destructive" onClick={() => toggleVerifyMutation.mutate({ id: company.id, verify: false })}>
                  Desativar
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem className="text-green-500" onClick={() => toggleVerifyMutation.mutate({ id: company.id, verify: true })}>
                  <CheckCircle className="h-4 w-4 mr-2" />Verificar
                </DropdownMenuItem>
              )}
              <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(company)}>
                <Trash2 className="h-4 w-4 mr-2" />Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Package className="h-4 w-4" />{company.productCount} produtos
          </div>
          {company.website_url && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Globe className="h-4 w-4" />{company.website_url}
            </div>
          )}
          {company.commercial_phone && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4" />{company.commercial_phone}
            </div>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <Badge variant="outline" className={company.is_verified ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}>
            {company.is_verified ? 'Verificada' : 'Pendente'}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {new Date(company.created_at).toLocaleDateString('pt-BR')}
          </span>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Empresas</h1>
            <p className="text-muted-foreground">Gerencie empresas parceiras e do marketplace.</p>
          </div>
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />Cadastrar Empresa
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total de Empresas', value: companies.length, icon: Building2 },
            { label: 'Verificadas', value: verified.length, icon: Star },
            { label: 'Produtos Ativos', value: companies.reduce((s, c) => s + c.productCount, 0), icon: Package },
            { label: 'Receita Estimada', value: 'R$ 45.2K', icon: DollarSign },
          ].map(s => (
            <Card key={s.label} className="bg-card border-border/50">
              <CardContent className="flex items-center gap-3 p-5">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar empresa..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">Todas ({companies.length})</TabsTrigger>
            <TabsTrigger value="verified">Verificadas ({verified.length})</TabsTrigger>
            <TabsTrigger value="pending">Pendentes ({pending.length})</TabsTrigger>
          </TabsList>
          {(['all', 'verified', 'pending'] as const).map(tab => {
            const list = tab === 'all' ? companies : tab === 'verified' ? verified : pending;
            return (
              <TabsContent key={tab} value={tab}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {isLoading ? (
                    <div className="col-span-full text-center p-8 text-muted-foreground">Carregando...</div>
                  ) : filterCompanies(list).length === 0 ? (
                    <div className="col-span-full text-center p-8 text-muted-foreground">Nenhuma empresa encontrada</div>
                  ) : filterCompanies(list).map(company => (
                    <CompanyCard key={company.id} company={company} />
                  ))}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>

      {/* Create Modal */}
      <CompanyFormModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={data => createMutation.mutate(data)}
        isLoading={createMutation.isPending}
      />

      {/* Edit Modal */}
      <CompanyFormModal
        open={!!editCompany}
        onOpenChange={v => !v && setEditCompany(null)}
        onSubmit={data => updateMutation.mutate({ id: editCompany.id, data })}
        initialData={editCompany ? toFormData(editCompany) : null}
        isLoading={updateMutation.isPending}
        title="Editar Empresa"
      />

      {/* Detail Modal */}
      <CompanyDetailModal
        open={!!detailCompany}
        onOpenChange={v => !v && setDetailCompany(null)}
        company={detailCompany}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={v => !v && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir empresa?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir "{deleteTarget?.trade_name || deleteTarget?.company_name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
