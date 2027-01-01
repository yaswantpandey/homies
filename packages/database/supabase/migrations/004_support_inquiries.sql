-- Migration 004: Persist customer support, membership, careers, and press inquiries cleanly with RLS

CREATE TABLE IF NOT EXISTS public.support_inquiries (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  subject TEXT NOT NULL DEFAULT 'General Query',
  message TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'contact' CHECK (source IN ('contact', 'membership', 'careers', 'press')),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
  reference_url TEXT,
  client_ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_inquiries_status_created
  ON public.support_inquiries (status, created_at DESC);

ALTER TABLE public.support_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS support_inquiries_select ON public.support_inquiries;
CREATE POLICY support_inquiries_select ON public.support_inquiries
  FOR SELECT TO authenticated
  USING (
    (SELECT public.is_admin())
    OR (user_id IS NOT NULL AND (SELECT auth.uid())::text = user_id)
  );

DROP POLICY IF EXISTS support_inquiries_update ON public.support_inquiries;
CREATE POLICY support_inquiries_update ON public.support_inquiries
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS support_inquiries_delete ON public.support_inquiries;
CREATE POLICY support_inquiries_delete ON public.support_inquiries
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));
