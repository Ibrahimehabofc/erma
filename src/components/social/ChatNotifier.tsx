import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { showGiftBurst } from "@/lib/gift-burst";
import type { GiftSend, Message } from "@/lib/social";

/** Site-wide notices for the signed-in member: new chat messages and received gifts. */
export function ChatNotifier() {
  const { userId } = useAuth();
  const qc = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    if (userId === null) return;
    const channel = supabase
      .channel(`inbox-${userId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `recipient_id=eq.${userId}` }, (payload) => {
        const m = payload.new as Message;
        void qc.invalidateQueries({ queryKey: ["messages"] });
        void qc.invalidateQueries({ queryKey: ["conversations"] });
        const open = window.location.pathname === "/chat" && new URLSearchParams(window.location.search).get("with") === m.sender_id;
        if (!open) {
          toast("💬 وصلتك رسالة جديدة", {
            action: { label: "فتح", onClick: () => { void router.navigate({ to: "/chat", search: { with: m.sender_id } }); } },
          });
        }
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "gift_sends", filter: `recipient_id=eq.${userId}` }, (payload) => {
        const g = payload.new as GiftSend;
        if (g.sender_id === userId) return;
        for (const k of ["profile", "gift-bag", "gift-sends", "transactions"]) void qc.invalidateQueries({ queryKey: [k] });
        showGiftBurst({ emoji: g.gift_emoji, name: g.gift_name, quantity: g.quantity, sender: g.sender_name, recipient: g.recipient_name });
        toast.success(`🎁 ${g.sender_name} أرسل لك ${g.gift_name} ×${g.quantity}`);
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [userId, qc, router]);
  return null;
}
