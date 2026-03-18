import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  enrolled_at: string;
  progress_percent: number;
  last_watched_at: string | null;
  course?: {
    id: string;
    title: string;
    category: string;
    level: string;
    price: number | null;
    cover_url: string | null;
    description: string | null;
    creator_id: string;
  };
}

export function useMyEnrollments() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-enrollments', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('enrollments')
        .select('*, course:courses(id, title, category, level, price, cover_url, description, creator_id)')
        .eq('user_id', user!.id)
        .order('last_watched_at', { ascending: false, nullsFirst: false });

      if (error) throw error;
      return (data || []) as Enrollment[];
    },
  });
}

export async function enrollInCourse(courseId: string, userId: string) {
  const { error } = await supabase
    .from('enrollments')
    .insert({ course_id: courseId, user_id: userId });
  return { error };
}

export async function updateEnrollmentProgress(courseId: string, userId: string, progressPercent: number) {
  const { error } = await supabase
    .from('enrollments')
    .update({ progress_percent: progressPercent, last_watched_at: new Date().toISOString() })
    .eq('course_id', courseId)
    .eq('user_id', userId);
  return { error };
}
