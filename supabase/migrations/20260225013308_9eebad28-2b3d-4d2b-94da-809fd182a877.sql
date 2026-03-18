
-- Create products table for company offerings
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  original_price NUMERIC(10,2),
  category TEXT NOT NULL DEFAULT 'geral',
  brand TEXT,
  cover_url TEXT,
  rating NUMERIC(2,1) DEFAULT 0,
  stock INTEGER DEFAULT 0,
  is_new BOOLEAN DEFAULT false,
  discount INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Everyone can view active products
CREATE POLICY "Anyone can view active products"
  ON public.products FOR SELECT
  USING (status = 'active');

-- Companies can manage their own products
CREATE POLICY "Companies can insert their products"
  ON public.products FOR INSERT
  WITH CHECK (auth.uid() = company_id);

CREATE POLICY "Companies can update their products"
  ON public.products FOR UPDATE
  USING (auth.uid() = company_id);

CREATE POLICY "Companies can delete their products"
  ON public.products FOR DELETE
  USING (auth.uid() = company_id);

-- Timestamp trigger
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
