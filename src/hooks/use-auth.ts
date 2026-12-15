import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery } from "@/lib/social";

export function useAuth(): { userId: string | null; ready: boolean } {
  const [state, setState] = useState<{ userId: string | null; ready: boolean }>({ userId: null, ready: false });
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setState({ userId: data.session?.user.id ?? null, ready: true }));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setState({ userId: s?.user.id ?? null, ready: true }));
    return () => sub.subscription.unsubscribe();
  }, []);
  return state;
}

/** The signed-in member's own profile (coins, charisma, level). */
export function useMe() {
  const { userId, ready } = useAuth();
  const q = useQuery({ ...profileQuery(userId ?? ""), enabled: userId !== null });
  return { userId, ready, me: q.data ?? null, loading: !ready || (userId !== null && q.isLoading) };
}
