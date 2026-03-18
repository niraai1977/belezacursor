import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface TopCourse {
  id: string;
  title: string;
  category: string;
  level: string;
  price: number | null;
  cover_url: string | null;
  creator_id: string;
  creator_name?: string;
  description: string | null;
  preview_url: string | null;
  view_count: number;
  avg_rating: number;
  total_ratings: number;
  total_duration_seconds: number;
  module_count: number;
}

export function useTopCourses() {
  const [topCourses, setTopCourses] = useState<TopCourse[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTopCourses = useCallback(async () => {
    const { data } = await supabase
      .from('courses')
      .select('id, title, category, level, price, cover_url, creator_id, description, preview_url, lessons(duration_seconds), course_modules(id)')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) {
      const courseIds = data.map((c: any) => c.id);
      
      // Get view counts
      const { data: views } = await supabase
        .from('course_views')
        .select('course_id')
        .in('course_id', courseIds);

      const viewCounts: Record<string, number> = {};
      (views || []).forEach((v: any) => {
        viewCounts[v.course_id] = (viewCounts[v.course_id] || 0) + 1;
      });

      // Get average ratings per course
      const { data: ratings } = await supabase
        .from('lesson_ratings')
        .select('rating, lesson_id, lessons!inner(course_id)')
        .in('lessons.course_id', courseIds);

      const ratingAgg: Record<string, { sum: number; count: number }> = {};
      (ratings || []).forEach((r: any) => {
        const cid = r.lessons?.course_id;
        if (cid) {
          if (!ratingAgg[cid]) ratingAgg[cid] = { sum: 0, count: 0 };
          ratingAgg[cid].sum += r.rating;
          ratingAgg[cid].count += 1;
        }
      });

      const creatorIds = [...new Set(data.map((c: any) => c.creator_id).filter(Boolean))] as string[];
      let creatorNames = new Map<string, string>();
      if (creatorIds.length > 0) {
        const { data: creators } = await supabase
          .from('public_creator_profiles')
          .select('user_id, full_name')
          .in('user_id', creatorIds);
        creatorNames = new Map((creators || []).map((creator: any) => [creator.user_id, creator.full_name]));
      }

      const sorted = data
        .map((c: any) => {
          const lessons = c.lessons || [];
          const modules = c.course_modules || [];
          const totalSeconds = lessons.reduce((sum: number, l: any) => sum + (l.duration_seconds || 0), 0);
          return {
            ...c,
            lessons: undefined,
            course_modules: undefined,
            creator_name: creatorNames.get(c.creator_id) || 'Instrutor(a)',
            view_count: viewCounts[c.id] || 0,
            avg_rating: ratingAgg[c.id] ? ratingAgg[c.id].sum / ratingAgg[c.id].count : 0,
            total_ratings: ratingAgg[c.id]?.count || 0,
            total_duration_seconds: totalSeconds,
            module_count: modules.length,
          };
        })
        .sort((a: TopCourse, b: TopCourse) => b.view_count - a.view_count);

      setTopCourses(sorted);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTopCourses();

    const channel = supabase
      .channel('landing-top-courses-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courses' }, fetchTopCourses)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'course_views' }, fetchTopCourses)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lesson_ratings' }, fetchTopCourses)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'creator_profiles' }, fetchTopCourses)
      .subscribe();

    const handleVisibility = () => {
      if (!document.hidden) fetchTopCourses();
    };

    window.addEventListener('focus', fetchTopCourses);
    document.addEventListener('visibilitychange', handleVisibility);

    const interval = window.setInterval(fetchTopCourses, 30000);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener('focus', fetchTopCourses);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(interval);
    };
  }, [fetchTopCourses]);

  return { topCourses, loading };
}

export async function recordCourseView(courseId: string, durationSeconds = 0) {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('course_views').insert({
    course_id: courseId,
    user_id: user?.id || null,
    duration_seconds: durationSeconds,
  });
}
