import { useState } from 'react';
// Layout provided by CreatorLayoutOutlet
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Calendar, Clock, Users, Plus, Loader2, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { AvailabilityModal } from '@/components/creator/AvailabilityModal';
import { CreateMentorshipModal } from '@/components/creator/CreateMentorshipModal';
import { useMentorships } from '@/hooks/useMentorships';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { HelpGuide } from '@/components/common/HelpGuide';

export default function CreatorMentoring() {
  const { user } = useAuth();
  const [availOpen, setAvailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const { data: mentorships, isLoading } = useMentorships(user?.id);
  const queryClient = useQueryClient();

  // Fetch real purchases for creator's mentorships
  const { data: purchaseCount = 0 } = useQuery({
    queryKey: ['creator-mentorship-purchases', user?.id],
    enabled: !!user && !!mentorships && mentorships.length > 0,
    queryFn: async () => {
      const mentorshipIds = (mentorships || []).map(m => m.id);
      const { count } = await supabase
        .from('mentorship_purchases')
        .select('id', { count: 'exact', head: true })
        .in('mentorship_id', mentorshipIds);
      return count || 0;
    },
  });

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('mentorships').delete().eq('id', id);
    if (error) toast.error('Erro ao remover.');
    else { toast.success('Mentoria removida.'); queryClient.invalidateQueries({ queryKey: ['mentorships'] }); }
  };

  const mentorshipCount = mentorships?.length || 0;

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">Mentoria</h1>
            <p className="text-muted-foreground">Gerencie suas sessões 1:1 com alunos.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => setAvailOpen(true)}>
              <Sparkles className="h-4 w-4" />Configurar Disponibilidade
            </Button>
            <Button className="gap-2" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />Desenvolver Mentorias
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Sparkles, label: 'Mentorias Criadas', value: mentorshipCount.toString() },
            { icon: Users, label: 'Contratações', value: purchaseCount.toString() },
            { icon: Clock, label: 'Status', value: mentorshipCount > 0 ? 'Ativa' : 'Sem mentorias' },
          ].map((s) => (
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

        {/* My Mentorship Offerings */}
        <Card className="bg-card border-border/50">
          <CardHeader><CardTitle className="text-base">Minhas Mentorias Disponíveis</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : !mentorships || mentorships.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Nenhuma mentoria criada. Clique em "Desenvolver Mentorias" para começar.</p>
            ) : (
              mentorships.map((m) => (
                <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    {m.cover_url ? (
                      <img src={m.cover_url} alt={m.title} className="h-10 w-14 rounded object-cover" />
                    ) : (
                      <div className="h-10 w-14 rounded bg-primary/10 flex items-center justify-center">
                        <Sparkles className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-sm">{m.title}</p>
                      <p className="text-xs text-muted-foreground">{m.duration_minutes}min • {m.price ? `R$ ${m.price.toFixed(2)}` : 'Gratuito'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs bg-green-500/10 text-green-500 border-green-500/30">Ativa</Badge>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(m.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {mentorshipCount === 0 && (
          <HelpGuide
            title="Como oferecer mentorias na plataforma"
            description="Guia passo a passo para começar a mentorar"
            steps={[
              { title: 'Configure sua disponibilidade', description: 'Clique em "Configurar Disponibilidade" e defina os dias e horários em que pode atender.' },
              { title: 'Crie uma mentoria', description: 'Clique em "Desenvolver Mentorias" e defina o tema, duração, preço e descrição.' },
              { title: 'Publique e divulgue', description: 'Sua mentoria ficará visível no Marketplace e na Home para os alunos contratarem.' },
              { title: 'Acompanhe contratações', description: 'As contratações aparecerão neste painel para você gerenciar.' },
            ]}
            tips={[
              'Mentorias com preço acessível e descrição clara atraem mais alunos.',
              'Ofereça uma sessão experimental gratuita para conquistar confiança.',
            ]}
          />
        )}
      </div>

      <AvailabilityModal open={availOpen} onOpenChange={setAvailOpen} />
      <CreateMentorshipModal open={createOpen} onOpenChange={setCreateOpen} onCreated={() => queryClient.invalidateQueries({ queryKey: ['mentorships'] })} />
    </>
  );
}
