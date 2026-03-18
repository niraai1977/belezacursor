import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CheckCircle, XCircle, Clock, BookOpen, Sparkles, Loader2, 
  User, Calendar, DollarSign
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';

interface ContentItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  price: number | null;
  cover_url: string | null;
  status: string;
  created_at: string;
  owner_id: string;
  owner_name: string;
  type: 'course' | 'mentorship';
  level?: string;
  duration_minutes?: number;
}

const PENDING_STATUSES = ['review', 'pending'];
const APPROVED_STATUSES = ['published', 'active'];
const REJECTED_STATUSES = ['rejected'];
const ALL_TRACKED_STATUSES = [...PENDING_STATUSES, ...APPROVED_STATUSES, ...REJECTED_STATUSES];

function classifyStatus(status: string): 'pending' | 'approved' | 'rejected' {
  if (APPROVED_STATUSES.includes(status)) return 'approved';
  if (REJECTED_STATUSES.includes(status)) return 'rejected';
  return 'pending';
}

function statusBadge(status: string) {
  const cls = classifyStatus(status);
  if (cls === 'approved') return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Aprovado</Badge>;
  if (cls === 'rejected') return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Rejeitado</Badge>;
  return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Aguardando</Badge>;
}

export default function TenantContentApproval() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<{ id: string; type: 'course' | 'mentorship'; title: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchAll = async () => {
    setLoading(true);

    // Fetch ALL courses that are not drafts (review, pending, published, rejected, active)
    const [coursesRes, mentorshipsRes] = await Promise.all([
      supabase
        .from('courses')
        .select('*')
        .in('status', ALL_TRACKED_STATUSES)
        .order('created_at', { ascending: false }),
      supabase
        .from('mentorships')
        .select('*')
        .in('status', ALL_TRACKED_STATUSES)
        .order('created_at', { ascending: false }),
    ]);

    const courseData = coursesRes.data || [];
    const mentorData = mentorshipsRes.data || [];

    // Fetch creator/mentor names
    const userIds = [...new Set([
      ...courseData.map((c: any) => c.creator_id),
      ...mentorData.map((m: any) => m.mentor_id),
    ])];

    let nameMap: Record<string, string> = {};
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name')
        .in('user_id', userIds);
      if (profiles) profiles.forEach((p: any) => {
        nameMap[p.user_id] = p.display_name || 'Usuário';
      });
    }

    const allItems: ContentItem[] = [
      ...courseData.map((c: any) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        category: c.category,
        price: c.price,
        cover_url: c.cover_url,
        status: c.status,
        created_at: c.created_at,
        owner_id: c.creator_id,
        owner_name: nameMap[c.creator_id] || 'Criador',
        type: 'course' as const,
        level: c.level,
      })),
      ...mentorData.map((m: any) => ({
        id: m.id,
        title: m.title,
        description: m.description,
        category: m.category,
        price: m.price,
        cover_url: m.cover_url,
        status: m.status,
        created_at: m.created_at,
        owner_id: m.mentor_id,
        owner_name: nameMap[m.mentor_id] || 'Mentor',
        type: 'mentorship' as const,
        duration_minutes: m.duration_minutes,
      })),
    ];

    // Sort by created_at descending
    allItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setItems(allItems);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const pendingItems = items.filter(i => classifyStatus(i.status) === 'pending');
  const approvedItems = items.filter(i => classifyStatus(i.status) === 'approved');
  const rejectedItems = items.filter(i => classifyStatus(i.status) === 'rejected');

  const handleApprove = async (item: ContentItem) => {
    setProcessing(item.id);
    const table = item.type === 'course' ? 'courses' : 'mentorships';
    const newStatus = item.type === 'course' ? 'published' : 'active';
    const updateData = item.type === 'course'
      ? { status: newStatus, published_at: new Date().toISOString() }
      : { status: newStatus };

    const { error } = await supabase.from(table).update(updateData as any).eq('id', item.id);
    setProcessing(null);
    if (error) toast.error('Erro ao aprovar.');
    else { toast.success(`"${item.title}" aprovado!`); fetchAll(); }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    setProcessing(rejectTarget.id);
    const table = rejectTarget.type === 'course' ? 'courses' : 'mentorships';
    const { error } = await supabase.from(table).update({ status: 'rejected' } as any).eq('id', rejectTarget.id);
    setProcessing(null);
    if (error) toast.error('Erro ao rejeitar.');
    else {
      toast.success(`"${rejectTarget.title}" rejeitado.`);
      setRejectOpen(false);
      setRejectTarget(null);
      setRejectReason('');
      fetchAll();
    }
  };

  const handleRevert = async (item: ContentItem) => {
    setProcessing(item.id);
    const table = item.type === 'course' ? 'courses' : 'mentorships';
    const revertStatus = item.type === 'course' ? 'review' : 'pending';
    const { error } = await supabase.from(table).update({ status: revertStatus } as any).eq('id', item.id);
    setProcessing(null);
    if (error) toast.error('Erro ao reverter.');
    else { toast.success(`"${item.title}" movido para pendente.`); fetchAll(); }
  };

  const openReject = (id: string, type: 'course' | 'mentorship', title: string) => {
    setRejectTarget({ id, type, title });
    setRejectReason('');
    setRejectOpen(true);
  };

  const renderItem = (item: ContentItem, showActions: 'pending' | 'approved' | 'rejected') => (
    <Card key={item.id} className="bg-card border-border/50 hover:border-primary/30 transition-all">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {item.cover_url ? (
            <img src={item.cover_url} alt="" className="h-20 w-32 rounded-lg object-cover flex-shrink-0" />
          ) : (
            <div className="h-20 w-32 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
              {item.type === 'course' ? <BookOpen className="h-6 w-6 text-muted-foreground" /> : <Sparkles className="h-6 w-6 text-muted-foreground" />}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-base">{item.title}</h3>
              <Badge variant="outline" className="text-[10px]">{item.type === 'course' ? 'Curso' : 'Mentoria'}</Badge>
              {statusBadge(item.status)}
            </div>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><User className="h-3 w-3" />{item.owner_name}</span>
              <span>{item.category}{item.level ? ` • ${item.level}` : ''}{item.duration_minutes ? ` • ${item.duration_minutes}min` : ''}</span>
              {item.price != null && item.price > 0 && (
                <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />R$ {item.price.toFixed(2)}</span>
              )}
            </div>
            {item.description && (
              <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{item.description}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <Calendar className="h-3 w-3" />Enviado em {new Date(item.created_at).toLocaleDateString('pt-BR')}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {showActions === 'pending' && (
              <>
                <Button size="sm" className="gap-1" onClick={() => handleApprove(item)} disabled={processing === item.id}>
                  {processing === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />}
                  Aprovar
                </Button>
                <Button size="sm" variant="destructive" className="gap-1" onClick={() => openReject(item.id, item.type, item.title)} disabled={processing === item.id}>
                  <XCircle className="h-3 w-3" />Rejeitar
                </Button>
              </>
            )}
            {showActions === 'approved' && (
              <Button size="sm" variant="outline" className="gap-1 text-yellow-500 hover:text-yellow-400" onClick={() => handleRevert(item)} disabled={processing === item.id}>
                {processing === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Clock className="h-3 w-3" />}
                Reverter
              </Button>
            )}
            {showActions === 'rejected' && (
              <Button size="sm" variant="outline" className="gap-1 text-green-500 hover:text-green-400" onClick={() => handleRevert(item)} disabled={processing === item.id}>
                {processing === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Clock className="h-3 w-3" />}
                Reenviar
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderEmpty = (msg: string) => (
    <p className="text-sm text-muted-foreground text-center py-8">{msg}</p>
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Aprovação de Conteúdo</h1>
        <p className="text-muted-foreground">Revise e aprove cursos e mentorias enviados pelos criadores.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: Clock, label: 'Pendentes', value: pendingItems.length, color: 'text-yellow-500 bg-yellow-500/10' },
          { icon: CheckCircle, label: 'Aprovados', value: approvedItems.length, color: 'text-green-500 bg-green-500/10' },
          { icon: XCircle, label: 'Rejeitados', value: rejectedItems.length, color: 'text-red-500 bg-red-500/10' },
          { icon: BookOpen, label: 'Total', value: items.length, color: 'text-blue-500 bg-blue-500/10' },
        ].map(s => (
          <Card key={s.label} className="bg-card border-border/50">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`h-11 w-11 rounded-xl ${s.color} flex items-center justify-center`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <Card className="bg-card border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
            <h3 className="text-lg font-semibold">Nenhum conteúdo enviado</h3>
            <p className="text-muted-foreground mt-1">Ainda não há conteúdo para revisão.</p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pending" className="gap-2">
              <Clock className="h-4 w-4" />Pendentes ({pendingItems.length})
            </TabsTrigger>
            <TabsTrigger value="approved" className="gap-2">
              <CheckCircle className="h-4 w-4" />Aprovados ({approvedItems.length})
            </TabsTrigger>
            <TabsTrigger value="rejected" className="gap-2">
              <XCircle className="h-4 w-4" />Rejeitados ({rejectedItems.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-3">
            {pendingItems.length === 0 ? renderEmpty('Nenhum conteúdo pendente de aprovação.') : pendingItems.map(i => renderItem(i, 'pending'))}
          </TabsContent>

          <TabsContent value="approved" className="space-y-3">
            {approvedItems.length === 0 ? renderEmpty('Nenhum conteúdo aprovado ainda.') : approvedItems.map(i => renderItem(i, 'approved'))}
          </TabsContent>

          <TabsContent value="rejected" className="space-y-3">
            {rejectedItems.length === 0 ? renderEmpty('Nenhum conteúdo rejeitado.') : rejectedItems.map(i => renderItem(i, 'rejected'))}
          </TabsContent>
        </Tabs>
      )}

      {/* Reject Dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle>Rejeitar Conteúdo</DialogTitle>
            <DialogDescription>
              Rejeitar "{rejectTarget?.title}". O criador poderá editar e reenviar.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Textarea
              placeholder="Motivo da rejeição (opcional)..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setRejectOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleReject} disabled={processing === rejectTarget?.id} className="gap-2">
              {processing === rejectTarget?.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
              Confirmar Rejeição
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
