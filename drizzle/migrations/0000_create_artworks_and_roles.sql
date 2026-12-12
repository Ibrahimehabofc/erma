CREATE TYPE public.app_role AS ENUM ('admin','user');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.handle_first_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role='admin') THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created_admin AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_first_admin();

CREATE TABLE public.artworks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, name text NOT NULL, description text NOT NULL DEFAULT '', image_url text, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX artworks_created_idx ON public.artworks(created_at desc);
GRANT SELECT ON public.artworks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.artworks TO authenticated;
ALTER TABLE public.artworks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read" ON public.artworks FOR SELECT TO anon USING (true);
CREATE POLICY "auth read" ON public.artworks FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin insert" ON public.artworks FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "admin update" ON public.artworks FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "admin delete" ON public.artworks FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()),'admin')));

CREATE POLICY "artwork images admin insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='artworks' AND (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "artwork images admin update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id='artworks' AND (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "artwork images admin delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id='artworks' AND (select public.has_role((select auth.uid()),'admin')));