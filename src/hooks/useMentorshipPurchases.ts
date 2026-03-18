import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface MentorshipPurchase {
  id: string;
  user_id: string;
  mentorship_id: string;
  purchased_at: string;
  status: string;
  mentorship?: {
    id: string;
    title: string;
    category: string;
    duration_minutes: number;
    price: number;
    cover_url: string | null;
    mentor_id: string;
  };
}

export function useMyMentorshipPurchases() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-mentorship-purchases', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: purchases, error: purchasesError } = await supabase
        .from('mentorship_purchases' as any)
        .select('id, user_id, mentorship_id, purchased_at, status')
        .eq('user_id', user!.id)
        .order('purchased_at', { ascending: false });

      if (purchasesError) throw purchasesError;

      const purchaseRows = ((purchases || []) as unknown as MentorshipPurchase[]);
      const mentorshipIds = purchaseRows.map((p) => p.mentorship_id);

      if (mentorshipIds.length === 0) {
        return purchaseRows;
      }

      const { data: mentorships, error: mentorshipsError } = await supabase
        .from('mentorships')
        .select('id, title, category, duration_minutes, price, cover_url, mentor_id')
        .in('id', mentorshipIds);

      if (mentorshipsError) throw mentorshipsError;

      const mentorshipMap = new Map((mentorships || []).map((m) => [m.id, m]));

      return purchaseRows.map((purchase) => ({
        ...purchase,
        mentorship: mentorshipMap.get(purchase.mentorship_id),
      }));
    },
  });
}

export async function purchaseMentorship(mentorshipId: string, userId: string) {
  const { error } = await supabase
    .from('mentorship_purchases' as any)
    .insert({ mentorship_id: mentorshipId, user_id: userId });

  return { error };
}
