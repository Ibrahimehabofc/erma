CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL CHECK (section IN ('id','land','auction','property')),
  item_kind text CHECK (item_kind IN ('id','land','property')),
  name text NOT NULL,
  id_number text,
  tier text NOT NULL DEFAULT 'normal' CHECK (tier IN ('normal','special','rare')),
  area text,
  location text,
  price numeric NOT NULL DEFAULT 0 CHECK (price >= 0),
  highest_bid numeric CHECK (highest_bid >= 0),
  ends_at timestamptz,
  description text NOT NULL DEFAULT '',
  image_url text,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','sold','reserved','in_auction')),
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listings_section_created_idx ON public.listings (section, created_at DESC);

GRANT SELECT ON public.listings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listings TO authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read" ON public.listings FOR SELECT TO anon USING (true);
CREATE POLICY "auth read" ON public.listings FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin insert" ON public.listings FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "admin update" ON public.listings FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "admin delete" ON public.listings FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid,
  listing_name text NOT NULL,
  action text NOT NULL CHECK (action IN ('created','updated','deleted','price_changed')),
  actor_id uuid,
  actor_email text,
  old_price numeric,
  new_price numeric,
  details text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activity_log_created_idx ON public.activity_log (created_at DESC);

GRANT SELECT ON public.activity_log TO authenticated;
GRANT ALL ON public.activity_log TO service_role;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin read" ON public.activity_log FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.log_listing_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _changes text[] := '{}';
BEGIN
  SELECT u.email::text INTO _email FROM auth.users u WHERE u.id = _uid;

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_log(listing_id, listing_name, action, actor_id, actor_email, new_price)
    VALUES (NEW.id, NEW.name, 'created', _uid, _email, NEW.price);
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.activity_log(listing_id, listing_name, action, actor_id, actor_email, old_price)
    VALUES (OLD.id, OLD.name, 'deleted', _uid, _email, OLD.price);
    RETURN OLD;
  END IF;

  IF NEW.price IS DISTINCT FROM OLD.price THEN
    INSERT INTO public.activity_log(listing_id, listing_name, action, actor_id, actor_email, old_price, new_price, details)
    VALUES (NEW.id, NEW.name, 'price_changed', _uid, _email, OLD.price, NEW.price, 'السعر');
  END IF;
  IF NEW.highest_bid IS DISTINCT FROM OLD.highest_bid THEN
    INSERT INTO public.activity_log(listing_id, listing_name, action, actor_id, actor_email, old_price, new_price, details)
    VALUES (NEW.id, NEW.name, 'price_changed', _uid, _email, OLD.highest_bid, NEW.highest_bid, 'أعلى مزايدة');
  END IF;

  IF NEW.name IS DISTINCT FROM OLD.name THEN _changes := _changes || 'الاسم'; END IF;
  IF NEW.section IS DISTINCT FROM OLD.section OR NEW.item_kind IS DISTINCT FROM OLD.item_kind THEN _changes := _changes || 'النوع'; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN _changes := _changes || 'الحالة'; END IF;
  IF NEW.id_number IS DISTINCT FROM OLD.id_number THEN _changes := _changes || 'رقم الـ ID'; END IF;
  IF NEW.tier IS DISTINCT FROM OLD.tier THEN _changes := _changes || 'درجة التميّز'; END IF;
  IF NEW.area IS DISTINCT FROM OLD.area THEN _changes := _changes || 'المساحة'; END IF;
  IF NEW.location IS DISTINCT FROM OLD.location THEN _changes := _changes || 'الموقع'; END IF;
  IF NEW.ends_at IS DISTINCT FROM OLD.ends_at THEN _changes := _changes || 'موعد انتهاء المزاد'; END IF;
  IF NEW.description IS DISTINCT FROM OLD.description THEN _changes := _changes || 'الوصف'; END IF;
  IF NEW.image_url IS DISTINCT FROM OLD.image_url THEN _changes := _changes || 'الصورة'; END IF;

  IF array_length(_changes, 1) > 0 THEN
    INSERT INTO public.activity_log(listing_id, listing_name, action, actor_id, actor_email, details)
    VALUES (NEW.id, NEW.name, 'updated', _uid, _email, array_to_string(_changes, '، '));
  END IF;
  RETURN NEW;
END $$;

REVOKE EXECUTE ON FUNCTION public.log_listing_change() FROM public, anon, authenticated;

CREATE TRIGGER listings_activity_log
AFTER INSERT OR UPDATE OR DELETE ON public.listings
FOR EACH ROW EXECUTE FUNCTION public.log_listing_change();