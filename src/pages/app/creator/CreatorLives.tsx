import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Calendar, Clock, Users, Loader2, Video, Pencil, Trash2 } from 'lucide-react';
import { ScheduleEventModal } from '@/components/creator/ScheduleEventModal';
import { EditEventModal } from '@/components/creator/EditEventModal';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Event {
  id: string;
  title: string;
  description: string | null;
  event_type: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  event_url: string | null;
  cover_url: string | null;
  registration_count?: number;
}

export default function CreatorLives() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<Event | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchEvents = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('events')
      .select('*, event_registrations(count)')
      .eq('creator_id', user.id)
      .order('scheduled_at', { ascending: true });

    if (error) toast.error('Erro ao carregar eventos.');
    else setEvents((data || []).map((e: any) => ({
      ...e,
      registration_count: e.event_registrations?.[0]?.count || 0,
    })));
    setLoading(false);
  };

  useEffect(() => { fetchEvents(); }, [user]);

  const handleCancel = async (id: string) => {
    const { error } = await supabase.from('events').update({ status: 'cancelled' }).eq('id', id);
    if (error) toast.error('Erro ao cancelar.');
    else { toast.success('Evento cancelado.'); fetchEvents(); }
  };

  const handleReactivate = async (id: string) => {
    const { error } = await supabase.from('events').update({ status: 'scheduled' }).eq('id', id);
    if (error) toast.error('Erro ao reativar.');
    else { toast.success('Evento reativado.'); fetchEvents(); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from('events').delete().eq('id', deleteId);
    if (error) toast.error('Erro ao excluir evento.');
    else { toast.success('Evento excluído.'); fetchEvents(); }
    setDeleteId(null);
  };

  const typeLabels: Record<string, string> = { live: 'Live', qa: 'Q&A', workshop: 'Workshop', masterclass: 'Masterclass' };
  const statusColors: Record<string, string> = {
    scheduled: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
    live: 'bg-green-500/10 text-green-500 border-green-500/30',
    completed: 'bg-muted text-muted-foreground border-border',
    cancelled: 'bg-red-500/10 text-red-500 border-red-500/30',
  };

  return (
    <>
      <div className="p-6 space-y-6">
        <ScheduleEventModal open={scheduleOpen} onOpenChange={(v) => { setScheduleOpen(v); if (!v) fetchEvents(); }} />
        <EditEventModal open={!!editEvent} onOpenChange={(v) => { if (!v) setEditEvent(null); }} event={editEvent} onSaved={fetchEvents} />

        <AlertDialog open={!!deleteId} onOpenChange={(v) => { if (!v) setDeleteId(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir Evento</AlertDialogTitle>
              <AlertDialogDescription>Tem certeza que deseja excluir este evento? Esta ação não pode ser desfeita.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Lives & Eventos</h1>
            <p className="text-muted-foreground">Agende e gerencie suas transmissões ao vivo.</p>
          </div>
          <Button className="gap-2" onClick={() => setScheduleOpen(true)}><Plus className="h-4 w-4" />Agendar Evento</Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : events.length === 0 ? (
          <Card className="bg-card border-border/50">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Video className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum evento agendado</h3>
              <p className="text-muted-foreground mb-4">Agende sua primeira live ou workshop.</p>
              <Button onClick={() => setScheduleOpen(true)} className="gap-2"><Plus className="h-4 w-4" />Agendar Primeiro Evento</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((event) => (
              <Card key={event.id} className="bg-card border-border/50 hover:border-primary/30 transition-all overflow-hidden">
                {event.cover_url && (
                  <div className="aspect-video w-full overflow-hidden">
                    <img src={event.cover_url} alt={event.title} className="w-full h-full object-contain bg-black/20" />
                  </div>
                )}
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className={statusColors[event.status]}>{event.status}</Badge>
                    <Badge variant="secondary">{typeLabels[event.event_type]}</Badge>
                  </div>
                  <h3 className="font-semibold">{event.title}</h3>
                  {event.description && <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{new Date(event.scheduled_at).toLocaleDateString('pt-BR')}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{new Date(event.scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{event.registration_count || 0} inscrito(s)</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => setEditEvent(event)}>
                      <Pencil className="h-3.5 w-3.5" />Editar
                    </Button>
                    {event.status === 'scheduled' && (
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => handleCancel(event.id)}>Cancelar</Button>
                    )}
                    {event.status === 'cancelled' && (
                      <Button variant="outline" size="sm" className="flex-1 text-green-500 hover:text-green-400" onClick={() => handleReactivate(event.id)}>Reativar</Button>
                    )}
                    <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteId(event.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
