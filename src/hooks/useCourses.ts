import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PublishedCourse {
  id: string;
  title: string;
  category: string;
  level: string;
  price: number | null;
  cover_url: string | null;
  preview_url: string | null;
  created_at: string;
  creator_id: string;
  creator_name?: string;
  description: string | null;
  published_at: string | null;
  total_duration_seconds: number;
  lesson_count: number;
  module_count: number;
}

export function formatCourseDuration(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0) return '';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}min`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}min`;
}

export function usePublishedCourses() {
  const [courses, setCourses] = useState<PublishedCourse[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCourses = useCallback(async () => {
    const { data } = await supabase
      .from('courses')
      .select('id, title, category, level, price, cover_url, preview_url, created_at, creator_id, description, published_at, lessons(duration_seconds), course_modules(id)')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    const creatorIds = [...new Set((data || []).map((c: any) => c.creator_id).filter(Boolean))] as string[];
    let creatorNames = new Map<string, string>();

    if (creatorIds.length > 0) {
      const { data: creators } = await supabase
        .from('public_creator_profiles')
        .select('user_id, full_name')
        .in('user_id', creatorIds);

      creatorNames = new Map((creators || []).map((creator: any) => [creator.user_id, creator.full_name]));
    }

    const mapped: PublishedCourse[] = (data || []).map((c: any) => {
      const lessons = c.lessons || [];
      const modules = c.course_modules || [];
      const totalSeconds = lessons.reduce((sum: number, l: any) => sum + (l.duration_seconds || 0), 0);
      return {
        id: c.id,
        title: c.title,
        category: c.category,
        level: c.level,
        price: c.price,
        cover_url: c.cover_url,
        preview_url: c.preview_url || null,
        created_at: c.created_at,
        creator_id: c.creator_id,
        creator_name: creatorNames.get(c.creator_id) || 'Instrutor(a)',
        description: c.description,
        published_at: c.published_at,
        total_duration_seconds: totalSeconds,
        lesson_count: lessons.length,
        module_count: modules.length,
      };
    });

    setCourses(mapped);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCourses();

    const channel = supabase
      .channel('landing-published-courses-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courses' }, fetchCourses)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lessons' }, fetchCourses)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'course_modules' }, fetchCourses)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'creator_profiles' }, fetchCourses)
      .subscribe();

    const handleVisibility = () => {
      if (!document.hidden) fetchCourses();
    };

    window.addEventListener('focus', fetchCourses);
    document.addEventListener('visibilitychange', handleVisibility);

    const interval = window.setInterval(fetchCourses, 30000);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener('focus', fetchCourses);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(interval);
    };
  }, [fetchCourses]);

  return { courses, loading };
}

export function useFeaturedCourses() {
  const { courses, loading } = usePublishedCourses();

  const featured = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return courses
      .filter((c) => {
        if (!c.published_at) return false;
        return new Date(c.published_at) >= thirtyDaysAgo;
      })
      .sort((a, b) => new Date(b.published_at!).getTime() - new Date(a.published_at!).getTime());
  }, [courses]);

  return { featured, courses, loading };
}
