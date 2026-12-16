import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  COIN, COMBOS, GIFT_CATEGORIES, charismaFor, comboTotal, errorText, formatCoins, giftsQuery, parseCombo, profileQuery, unwrap,
  type Gift, type Profile,
} from "@/lib/social";
import { showGiftBurst } from "@/lib/gift-burst";
import { MemberGate } from "@/components/social/MemberGate";
import { MemberPicker } from "@/components/social/MemberPicker";
import { MemberAvatar, MemberName } from "@/components/social/MemberAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/gifts")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { to?: string } => (typeof s["to"] === "string" ? { to: s["to"] } : {}),
  head: () => ({
    meta: [
      { title: "متجر الهدايا | ERMA" },
      { name: "description", content: "أكثر من 100 هدية في ERMA: ورود، سيارات، قصور، ألماس وتيجان، مع كومبو الإرسال المتعدد." },
      { property: "og:title", content: "متجر الهدايا | ERMA" },
      { property: "og:description", content: "أرسل الهدايا لأعضاء ERMA بالكومبو وارفع الكاريزما." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GiftsPage,
});

function GiftsPage() {
  return <MemberGate>{(me) => <Gifts me={me} />}</MemberGate>;
}

function Gifts({ me }: { me: Profile }) {
  const { to } = Route.useSearch();
  const { data: gifts = [], isLoading } = useQuery(giftsQuery);
  const { data: preset } = useQuery({ ...profileQuery(to ?? ""), enabled: to !== undefined });
  const [cat, setCat] = useState("all");
  const [picked, setPicked] = useState<Gift | null>(null);
  const list = gifts.filter((g) => g.active && (cat === "all" || g.category === cat));
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-4xl font-bold text-gold">متجر الهدايا</h1>
          <p className="text-sm text-muted-foreground">كل 5 عملات ذهبية = 1 كاريزما للمستلم{preset ? ` · الإرسال إلى ${preset.username}` : ""}</p>
        </div>
        <p className="shrink-0 rounded-full border border-primary/40 px-4 py-2 text-sm font-bold text-primary" dir="ltr" data-testid="balance">🪙 {formatCoins(me.coins)}</p>
      </div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
        {[{ key: "all", label: "الكل" }, ...GIFT_CATEGORIES].map((c) => (
          <button key={c.key} type="button" onClick={() => setCat(c.key)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${cat === c.key ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-primary"}`}>
            {c.label}
          </button>
        ))}
      </div>
      {isLoading ? <p className="text-muted-foreground">جارٍ التحميل...</p> : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {list.map((g) => (
            <div key={g.id} className="flex flex-col items-center rounded-2xl border border-border bg-card p-3 text-center transition hover:border-primary/60 hover:shadow-gold">
              <span className="text-5xl transition-transform hover:scale-110" aria-hidden>{g.emoji}</span>
              <p className="mt-2 w-full truncate text-sm font-bold">{g.name}</p>
              <p className="text-xs text-primary" dir="ltr">🪙 {formatCoins(g.price)}</p>
              <Button size="sm" className="mt-2 w-full bg-gold text-primary-foreground" aria-label={`إرسال ${g.name}`} onClick={() => setPicked(g)}>إرسال</Button>
            </div>
          ))}
        </div>
      )}
      <Dialog open={picked !== null} onOpenChange={(o) => { if (!o) setPicked(null); }}>
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-display text-2xl">إرسال هدية</DialogTitle></DialogHeader>
          {picked && <SendForm key={picked.id} me={me} gift={picked} initial={preset ?? me} onDone={() => setPicked(null)} />}
        </DialogContent>
      </Dialog>
    </main>
  );
}

function SendForm({ me, gift, initial, onDone }: { me: Profile; gift: Gift; initial: Profile; onDone: () => void }) {
  const qc = useQueryClient();
  const [recipient, setRecipient] = useState<Profile>(initial);
  const [picking, setPicking] = useState(false);
  const [raw, setRaw] = useState("1");
  const qty = parseCombo(raw);
  const total = qty === null ? 0 : comboTotal(gift.price, qty);
  const short = total > me.coins;
  const send = useMutation({
    mutationFn: async (q: number) => (await unwrap(supabase.rpc("send_gift", { _gift_id: gift.id, _quantity: q, _recipient: recipient.id }))) as unknown as { total: number; charisma: number; leveled_up: boolean },
    onSuccess: (r, q) => {
      showGiftBurst({ emoji: gift.emoji, name: gift.name, quantity: q, sender: me.username, recipient: recipient.id === me.id ? "نفسه" : recipient.username });
      toast.success(`تم الإرسال: ${formatCoins(r.total)} ${COIN} · +${formatCoins(r.charisma)} كاريزما${r.leveled_up ? " · ترقية مستوى! 🎉" : ""}`);
      for (const k of ["profile", "profiles-by-id", "members", "gift-sends", "gift-bag", "transactions"]) void qc.invalidateQueries({ queryKey: [k] });
      onDone();
    },
    onError: (e) => toast.error(errorText(e)),
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3">
        <span className="text-5xl" aria-hidden>{gift.emoji}</span>
        <div><p className="font-bold">{gift.name}</p><p className="text-sm text-primary" dir="ltr">🪙 {formatCoins(gift.price)}</p></div>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-bold">المستلم</p>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-border p-2" data-testid="recipient">
          <MemberAvatar member={recipient} size={36} />
          <div className="min-w-0"><MemberName member={recipient} />{recipient.id === me.id && <p className="text-xs text-muted-foreground">حسابك</p>}</div>
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => { setRecipient(me); setPicking(false); }}>لنفسي</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setPicking(!picking)}>اختر عضواً</Button>
        </div>
        {picking && <MemberPicker onPick={(p) => { setRecipient(p); setPicking(false); }} />}
      </div>
      <div className="space-y-2">
        <p className="text-sm font-bold">الكومبو</p>
        <div className="flex flex-wrap gap-2">
          {COMBOS.map((c) => (
            <button key={c} type="button" dir="ltr" onClick={() => setRaw(String(c))}
              className={`rounded-full border px-3 py-1 text-sm font-bold ${qty === c ? "border-primary bg-primary/20 text-primary" : "border-border text-muted-foreground"}`}>×{c}</button>
          ))}
        </div>
        <Input type="number" inputMode="numeric" min={1} dir="ltr" value={raw} onChange={(e) => setRaw(e.target.value)} aria-label="عدد مرات الإرسال" />
      </div>
      <div className="rounded-xl border border-primary/40 bg-primary/5 p-3 text-sm">
        <p className="flex justify-between"><span>الإجمالي</span><b className="text-primary" dir="ltr" data-testid="combo-total">🪙 {formatCoins(total)}</b></p>
        <p className="flex justify-between"><span>الكاريزما للمستلم</span><b dir="ltr">✨ {formatCoins(charismaFor(total))}</b></p>
        <p className="flex justify-between text-muted-foreground"><span>رصيدك</span><span dir="ltr">🪙 {formatCoins(me.coins)}</span></p>
      </div>
      {qty === null ? <p className="text-sm text-destructive">اكتب عدداً صحيحاً من 1 إلى 100,000</p> : short ? <p className="text-sm text-destructive" role="alert">رصيدك غير كافٍ لهذا الكومبو</p> : null}
      <Button className="w-full bg-gold text-primary-foreground" disabled={qty === null || short || send.isPending} onClick={() => { if (qty !== null) send.mutate(qty); }}>
        {send.isPending ? "جارٍ الإرسال..." : "تأكيد الإرسال"}
      </Button>
    </div>
  );
}
