import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface UpcomingEvent {
  id: string;
  title: string;
  description: string | null;
  event_type: string;
  scheduled_at: string;
  duration_minutes: number | null;
  max_attendees: number | null;
  status: string;
  creator_id: string;
  event_url: string | null;
  cover_url: string | null;
  price: number | null;
  creator_name?: string;
}

export function useUpcomingEvents() {
  const [events, setEvents] = useState<UpcomingEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      const { data } = await supabase
        .from('events')
        .select('id, title, description, event_type, scheduled_at, duration_minutes, max_attendees, status, creator_id, event_url, cover_url, price')
        .in('status', ['scheduled', 'live'])
        .gte('scheduled_at', new Date().toISOString())
        .order('scheduled_at', { ascending: true })
        .limit(10);

      const rows = (data as any[]) || [];
      const creatorIds = [...new Set(rows.map(e => e.creator_id).filter(Boolean))] as string[];
      let creatorNames = new Map<string, string>();

      if (creatorIds.length > 0) {
        const { data: creators } = await supabase
          .from('public_creator_profiles')
          .select('user_id, full_name')
          .in('user_id', creatorIds);
        creatorNames = new Map((creators || []).map((c: any) => [c.user_id, c.full_name]));
      }

      setEvents(rows.map(e => ({
        ...e,
        creator_name: creatorNames.get(e.creator_id) || undefined,
      })));
      setLoading(false);
    };
    fetchEvents();
  }, []);

  return { events, loading };
}

export function useEventRegistration(eventId: string | null) {
  const { user } = useAuth();
  const [registered, setRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  useEffect(() => {
    if (!user || !eventId) { setCheckingStatus(false); return; }
    const check = async () => {
      setCheckingStatus(true);
      const { data } = await supabase
        .from('event_registrations')
        .select('id')
        .eq('event_id', eventId)
        .eq('user_id', user.id)
        .maybeSingle();
      setRegistered(!!data);
      setCheckingStatus(false);
    };
    check();
  }, [user, eventId]);

  const toggleRegistration = async () => {
    if (!user || !eventId) return;
    setRegistering(true);
    try {
      if (registered) {
        const { error } = await supabase
          .from('event_registrations')
          .delete()
          .eq('event_id', eventId)
          .eq('user_id', user.id);
        if (error) throw error;
        setRegistered(false);
        toast.success('Inscrição cancelada.');
      } else {
        const { error } = await supabase
          .from('event_registrations')
          .insert({ event_id: eventId, user_id: user.id });
        if (error) throw error;
        setRegistered(true);
        toast.success('Inscrição confirmada! Você receberá o link do evento.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Erro na inscrição.');
    } finally {
      setRegistering(false);
    }
  };

  return { registered, registering, checkingStatus, toggleRegistration };
}
