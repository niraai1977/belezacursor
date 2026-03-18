import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Mentorship {
  id: string;
  mentor_id: string;
  title: string;
  description: string | null;
  category: string;
  duration_minutes: number;
  price: number;
  cover_url: string | null;
  status: string;
  max_students: number | null;
  created_at: string;
  mentor_name?: string;
}

export function useMentorships(mentorId?: string) {
  return useQuery({
    queryKey: ['mentorships', mentorId],
    queryFn: async () => {
      let query = supabase.from('mentorships').select('*').eq('status', 'active');
      if (mentorId) query = query.eq('mentor_id', mentorId);
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as Mentorship[];
    },
  });
}

export function useActiveMentorships() {
  return useQuery({
    queryKey: ['active-mentorships'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mentorships')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      if (error) throw error;

      // Fetch mentor names from profiles
      const mentorIds = [...new Set((data || []).map((m: any) => m.mentor_id))];
      let mentorNames: Record<string, string> = {};
      if (mentorIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, display_name')
          .in('user_id', mentorIds);
        if (profiles) {
          profiles.forEach((p: any) => { mentorNames[p.user_id] = p.display_name || 'Mentor'; });
        }
      }

      return (data || []).map((m: any) => ({
        ...m,
        mentor_name: mentorNames[m.mentor_id] || 'Mentor',
      })) as Mentorship[];
    },
  });
}
