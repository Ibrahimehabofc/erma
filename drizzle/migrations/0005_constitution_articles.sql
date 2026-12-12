CREATE TABLE public.constitution_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number integer NOT NULL DEFAULT 1,
  title text NOT NULL DEFAULT '',
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX constitution_articles_number_idx ON public.constitution_articles (number);
GRANT SELECT ON public.constitution_articles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.constitution_articles TO authenticated;
GRANT ALL ON public.constitution_articles TO service_role;
ALTER TABLE public.constitution_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read" ON public.constitution_articles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "owner insert" ON public.constitution_articles FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "owner update" ON public.constitution_articles FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "owner delete" ON public.constitution_articles FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));