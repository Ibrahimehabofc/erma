ALTER TABLE public.user_roles ADD COLUMN is_owner boolean NOT NULL DEFAULT false;

UPDATE public.user_roles r SET is_owner = true
WHERE r.role = 'admin'
  AND r.user_id = (
    SELECT u.id FROM auth.users u
    JOIN public.user_roles r2 ON r2.user_id = u.id AND r2.role = 'admin'
    ORDER BY u.created_at LIMIT 1
  );

CREATE UNIQUE INDEX user_roles_single_owner_idx ON public.user_roles (is_owner) WHERE is_owner;

CREATE OR REPLACE FUNCTION public.handle_first_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role='admin') THEN
    INSERT INTO public.user_roles(user_id, role, is_owner) VALUES (NEW.id, 'admin', true);
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.is_owner(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND is_owner) $$;

CREATE OR REPLACE FUNCTION public.list_accounts()
RETURNS TABLE (user_id uuid, email text, is_admin boolean, is_owner boolean)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_owner(auth.uid()) THEN
    RAISE EXCEPTION 'not owner' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT u.id, u.email::text,
           EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = u.id AND r.role = 'admin'),
           EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = u.id AND r.is_owner)
    FROM auth.users u
    ORDER BY u.created_at;
END $$;

CREATE OR REPLACE FUNCTION public.set_admin(_user_id uuid, _make boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_owner(auth.uid()) THEN
    RAISE EXCEPTION 'not owner' USING ERRCODE = '42501';
  END IF;
  IF public.is_owner(_user_id) THEN
    RAISE EXCEPTION 'cannot change owner' USING ERRCODE = '42501';
  END IF;
  IF _make THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (_user_id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSE
    DELETE FROM public.user_roles WHERE user_id = _user_id AND role = 'admin' AND NOT is_owner;
  END IF;
END $$;

REVOKE EXECUTE ON FUNCTION public.is_owner(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.list_accounts() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.set_admin(uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_owner(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.list_accounts() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.set_admin(uuid, boolean) TO authenticated, service_role;