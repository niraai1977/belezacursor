import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Product {
  id: string;
  company_id: string;
  title: string;
  description: string | null;
  price: number;
  original_price: number | null;
  category: string;
  brand: string | null;
  cover_url: string | null;
  rating: number;
  stock: number;
  is_new: boolean;
  discount: number;
  status: string;
  created_at: string;
  company_name?: string;
}

export function useActiveProducts() {
  return useQuery({
    queryKey: ['active-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products' as any)
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      const products = (data || []) as unknown as Product[];

      // Fetch company names from profiles
      const companyIds = [...new Set(products.map((p) => p.company_id))];
      let companyNames: Record<string, string> = {};
      if (companyIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, display_name')
          .in('user_id', companyIds);
        if (profiles) {
          profiles.forEach((p: any) => {
            companyNames[p.user_id] = p.display_name || 'Marca';
          });
        }
      }

      return products.map((p) => ({
        ...p,
        company_name: companyNames[p.company_id] || 'Marca',
      }));
    },
  });
}
