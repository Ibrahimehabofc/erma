CREATE OR REPLACE FUNCTION public.log_listing_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _changes text[] := ARRAY[]::text[];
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

  IF NEW.name IS DISTINCT FROM OLD.name THEN _changes := array_append(_changes, 'الاسم'::text); END IF;
  IF NEW.section IS DISTINCT FROM OLD.section OR NEW.item_kind IS DISTINCT FROM OLD.item_kind THEN _changes := array_append(_changes, 'النوع'::text); END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN _changes := array_append(_changes, 'الحالة'::text); END IF;
  IF NEW.id_number IS DISTINCT FROM OLD.id_number THEN _changes := array_append(_changes, 'رقم الـ ID'::text); END IF;
  IF NEW.tier IS DISTINCT FROM OLD.tier THEN _changes := array_append(_changes, 'درجة التميّز'::text); END IF;
  IF NEW.area IS DISTINCT FROM OLD.area THEN _changes := array_append(_changes, 'المساحة'::text); END IF;
  IF NEW.location IS DISTINCT FROM OLD.location THEN _changes := array_append(_changes, 'الموقع'::text); END IF;
  IF NEW.ends_at IS DISTINCT FROM OLD.ends_at THEN _changes := array_append(_changes, 'موعد انتهاء المزاد'::text); END IF;
  IF NEW.description IS DISTINCT FROM OLD.description THEN _changes := array_append(_changes, 'الوصف'::text); END IF;
  IF NEW.image_url IS DISTINCT FROM OLD.image_url THEN _changes := array_append(_changes, 'الصورة'::text); END IF;

  IF array_length(_changes, 1) > 0 THEN
    INSERT INTO public.activity_log(listing_id, listing_name, action, actor_id, actor_email, details)
    VALUES (NEW.id, NEW.name, 'updated', _uid, _email, array_to_string(_changes, '، '));
  END IF;
  RETURN NEW;
END $$;

REVOKE EXECUTE ON FUNCTION public.log_listing_change() FROM public, anon, authenticated;