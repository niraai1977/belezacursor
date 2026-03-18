
-- Documentation/changelog table to track all requests and changes
CREATE TABLE public.platform_docs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  version VARCHAR(20) NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'change', -- 'change', 'fix', 'feature', 'request', 'rule'
  title TEXT NOT NULL,
  description TEXT,
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  status VARCHAR(20) NOT NULL DEFAULT 'done', -- 'done', 'pending', 'in_progress'
  created_by VARCHAR(100) DEFAULT 'system'
);

-- Enable RLS
ALTER TABLE public.platform_docs ENABLE ROW LEVEL SECURITY;

-- Only global admins can manage docs
CREATE POLICY "Global admins can manage docs"
ON public.platform_docs
FOR ALL
TO authenticated
USING (public.is_global_admin(auth.uid()));

-- All authenticated users can read docs
CREATE POLICY "Authenticated users can read docs"
ON public.platform_docs
FOR SELECT
TO authenticated
USING (true);
