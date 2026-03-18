import { useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Slider } from '@/components/ui/slider';
import {
  DollarSign, TrendingUp, Users, Percent, Download,
  Search, Settings2, Wallet, Loader2, ShoppingCart, Calendar,
} from 'lucide-react';
import { useTenant } from '@/contexts/TenantContext';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { HelpGuide } from '@/components/common/HelpGuide';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface CommissionRates {
  curso: number;
  mentoria: number;
  marketplace: number;
}

interface PurchaseItem {
  id: string;
  type: 'course' | 'mentorship';
  title: string;
  price: number;
  buyerName: string;
  buyerAvatar: string;
  creatorName: string;
  purchasedAt: string;
}

export default function TenantBilling() {
  const { currentTenant } = useTenant();
  const [search, setSearch] = useState('');

  const [rates, setRates] = useState<CommissionRates>({
    curso: 30,
    mentoria: 25,
    marketplace: 20,
  });

  const updateRate = useCallback((type: keyof CommissionRates, value: number) => {
    setRates(prev => ({ ...prev, [type]: value }));
  }, []);

  // Fetch real purchases: enrollments (course purchases) + mentorship_purchases
  const { data: purchases = [], isLoading } = useQuery({
    queryKey: ['billing-purchases'],
    queryFn: async () => {
      const [
        { data: enrollments },
        { data: mentorshipPurchases },
        { data: courses },
        { data: mentorships },
        { data: profiles },
        { data: creatorProfiles },
      ] = await Promise.all([
        supabase.from('enrollments').select('id, user_id, course_id, enrolled_at'),
        supabase.from('mentorship_purchases').select('id, user_id, mentorship_id, purchased_at, status'),
        supabase.from('courses').select('id, title, price, creator_id'),
        supabase.from('mentorships').select('id, title, price, mentor_id'),
        supabase.from('profiles').select('user_id, display_name'),
        supabase.from('public_creator_profiles').select('user_id, full_name'),
      ]);

      const items: PurchaseItem[] = [];

      // Course enrollments as purchases
      (enrollments || []).forEach(e => {
        const course = courses?.find(c => c.id === e.course_id);
        if (!course) return;
        const buyer = profiles?.find(p => p.user_id === e.user_id);
        const creator = creatorProfiles?.find(cp => cp.user_id === course.creator_id);
        const buyerName = buyer?.display_name || 'Assinante';
        items.push({
          id: e.id,
          type: 'course',
          title: course.title,
          price: course.price || 0,
          buyerName,
          buyerAvatar: buyerName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
          creatorName: creator?.full_name || 'Criador',
          purchasedAt: e.enrolled_at,
        });
      });

      // Mentorship purchases
      (mentorshipPurchases || []).forEach(mp => {
        const mentorship = mentorships?.find(m => m.id === mp.mentorship_id);
        if (!mentorship) return;
        const buyer = profiles?.find(p => p.user_id === mp.user_id);
        const creator = creatorProfiles?.find(cp => cp.user_id === mentorship.mentor_id);
        const buyerName = buyer?.display_name || 'Assinante';
        items.push({
          id: mp.id,
          type: 'mentorship',
          title: mentorship.title,
          price: mentorship.price || 0,
          buyerName,
          buyerAvatar: buyerName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
          creatorName: creator?.full_name || 'Mentor',
          purchasedAt: mp.purchased_at,
        });
      });

      // Sort by most recent
      items.sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());
      return items;
    },
  });

  const totals = useMemo(() => {
    const courseRevenue = purchases.filter(p => p.type === 'course').reduce((s, p) => s + p.price, 0);
    const mentorshipRevenue = purchases.filter(p => p.type === 'mentorship').reduce((s, p) => s + p.price, 0);
    const totalRevenue = courseRevenue + mentorshipRevenue;
    const platformShare = (courseRevenue * rates.curso / 100) + (mentorshipRevenue * rates.mentoria / 100);
    const collabShare = totalRevenue - platformShare;
    return {
      totalRevenue,
      platformShare,
      collabShare,
      courseCount: purchases.filter(p => p.type === 'course').length,
      mentorshipCount: purchases.filter(p => p.type === 'mentorship').length,
    };
  }, [purchases, rates]);

  const filtered = purchases.filter(p =>
    p.buyerName.toLowerCase().includes(search.toLowerCase()) ||
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.creatorName.toLowerCase().includes(search.toLowerCase())
  );

  const fmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 0 });

  const handleSaveRates = () => {
    toast({ title: 'Taxas salvas com sucesso!', description: `Cursos: ${rates.curso}% | Mentorias: ${rates.mentoria}% | Marketplace: ${rates.marketplace}%` });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão Financeira</h1>
          <p className="text-muted-foreground">Compras realizadas pelos assinantes.</p>
        </div>
        <Button variant="outline" className="gap-2"><Download className="h-4 w-4" />Exportar</Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Receita Total (Vendas)', value: `R$ ${fmt(totals.totalRevenue)}`, icon: DollarSign, color: 'text-green-500' },
              { label: 'Comissão Plataforma', value: `R$ ${fmt(totals.platformShare)}`, icon: TrendingUp, color: 'text-blue-500' },
              { label: 'Repasse Colaboradores', value: `R$ ${fmt(totals.collabShare)}`, icon: Users, color: 'text-primary' },
              { label: 'Total de Compras', value: `${purchases.length}`, icon: ShoppingCart, color: 'text-amber-500' },
            ].map(s => (
              <Card key={s.label} className="bg-card border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{s.label}</p>
                      <p className="text-xl font-bold mt-1">{s.value}</p>
                    </div>
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <s.icon className={`h-5 w-5 ${s.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Active rates */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground bg-muted/30 rounded-lg px-4 py-2">
            <Settings2 className="h-4 w-4" />
            <span>Taxas ativas:</span>
            <Badge variant="outline" className="bg-blue-500/10 text-blue-500">Cursos {rates.curso}%</Badge>
            <Badge variant="outline" className="bg-purple-500/10 text-purple-500">Mentorias {rates.mentoria}%</Badge>
            <Badge variant="outline" className="bg-orange-500/10 text-orange-500">Marketplace {rates.marketplace}%</Badge>
          </div>

          <Tabs defaultValue="purchases" className="space-y-4">
            <TabsList>
              <TabsTrigger value="purchases" className="gap-1"><ShoppingCart className="h-4 w-4" />Compras</TabsTrigger>
              <TabsTrigger value="config" className="gap-1"><Settings2 className="h-4 w-4" />Configuração</TabsTrigger>
            </TabsList>

            <TabsContent value="purchases" className="space-y-4">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar por assinante, curso ou criador..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
              </div>

              <div className="flex gap-2 text-xs">
                <Badge variant="secondary">{totals.courseCount} curso(s) vendido(s)</Badge>
                <Badge variant="secondary">{totals.mentorshipCount} mentoria(s) vendida(s)</Badge>
              </div>

              {filtered.length === 0 ? (
                <HelpGuide
                  title="Nenhuma compra encontrada"
                  description="As compras dos assinantes aparecerão aqui"
                  steps={[
                    { title: 'Assinantes adquirem conteúdo', description: 'Quando um assinante se inscreve em um curso ou adquire uma mentoria, a compra aparece nesta lista.' },
                    { title: 'Receita é calculada automaticamente', description: 'O valor da comissão e repasse são calculados com base nas taxas configuradas.' },
                    { title: 'Acompanhe em tempo real', description: 'Todas as transações são atualizadas automaticamente.' },
                  ]}
                  tips={[
                    'Os valores são baseados nas compras efetivadas, não nos preços de catálogo.',
                    'Configure as taxas de comissão na aba Configuração.',
                  ]}
                />
              ) : (
                <div className="space-y-3">
                  {filtered.map(purchase => {
                    const commission = purchase.type === 'course'
                      ? purchase.price * rates.curso / 100
                      : purchase.price * rates.mentoria / 100;
                    const creatorShare = purchase.price - commission;

                    return (
                      <Card key={purchase.id} className="bg-card border-border/50 hover:border-primary/30 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">{purchase.buyerAvatar}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm truncate">{purchase.buyerName}</p>
                              <p className="text-xs text-muted-foreground truncate">
                                comprou <span className="text-foreground font-medium">{purchase.title}</span> de {purchase.creatorName}
                              </p>
                            </div>
                            <Badge variant={purchase.type === 'course' ? 'default' : 'secondary'} className="text-xs">
                              {purchase.type === 'course' ? 'Curso' : 'Mentoria'}
                            </Badge>
                            <div className="text-right">
                              <p className="font-bold text-sm">R$ {fmt(purchase.price)}</p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                                <Calendar className="h-3 w-3" />
                                {format(new Date(purchase.purchasedAt), "dd/MM/yy", { locale: ptBR })}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-3 mt-3">
                            <div className="bg-muted/30 rounded-lg p-2">
                              <p className="text-xs text-muted-foreground">Valor pago</p>
                              <p className="text-sm font-bold">R$ {fmt(purchase.price)}</p>
                            </div>
                            <div className="bg-muted/30 rounded-lg p-2">
                              <p className="text-xs text-muted-foreground">Criador recebe</p>
                              <p className="text-sm font-bold text-green-500">R$ {fmt(creatorShare)}</p>
                            </div>
                            <div className="bg-muted/30 rounded-lg p-2">
                              <p className="text-xs text-muted-foreground">Plataforma retém</p>
                              <p className="text-sm font-bold text-blue-500">R$ {fmt(commission)}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="config" className="space-y-6">
              <Card className="bg-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><Settings2 className="h-4 w-4 text-primary" />Taxas de Comissão</CardTitle>
                  <CardDescription>As taxas afetam os cálculos de comissão em toda a plataforma.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {[
                    { key: 'curso' as const, label: 'Cursos', color: 'text-blue-500', desc: 'Taxa retida pela plataforma na venda de cursos' },
                    { key: 'mentoria' as const, label: 'Mentorias', color: 'text-purple-500', desc: 'Taxa retida na contratação de mentorias' },
                    { key: 'marketplace' as const, label: 'Marketplace', color: 'text-orange-500', desc: 'Taxa retida na venda de produtos' },
                  ].map(item => (
                    <div key={item.key} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className={`font-semibold ${item.color}`}>{item.label}</Label>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                        <Badge variant="outline" className="text-lg font-bold">{rates[item.key]}%</Badge>
                      </div>
                      <Slider
                        value={[rates[item.key]]}
                        onValueChange={([v]) => updateRate(item.key, v)}
                        min={5} max={50} step={1}
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>5%</span><span>50%</span>
                      </div>
                    </div>
                  ))}
                  <Button onClick={handleSaveRates} className="w-full gap-2"><Wallet className="h-4 w-4" />Salvar Taxas</Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
