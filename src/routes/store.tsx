import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ITEM_KINDS, errorText, formatCoins, inventoryQuery, storeItemsQuery, unwrap, type Profile, type StoreItem } from "@/lib/social";
import { MemberGate } from "@/components/social/MemberGate";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/store")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "ERMA Store | ERMA" },
      { name: "description", content: "متجر ERMA: إطارات، صور حسابات، زخارف، ألقاب وعناصر نادرة ومحدودة بالعملات الذهبية." },
      { property: "og:title", content: "ERMA Store | ERMA" },
      { property: "og:description", content: "إطارات وألقاب وزخارف وعناصر نادرة لحسابك في ERMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StorePage,
});

function StorePage() {
  return <MemberGate>{(me) => <Store me={me} />}</MemberGate>;
}

function Store({ me }: { me: Profile }) {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery(storeItemsQuery);
  const { data: owned = [] } = useQuery(inventoryQuery(me.id));
  const [kind, setKind] = useState("all");
  const buy = useMutation({
    mutationFn: (item: StoreItem) => unwrap(supabase.rpc("buy_item", { _item_id: item.id })),
    onSuccess: (_r, item) => {
      toast.success(`تم شراء «${item.name}» وأُضيف إلى حقيبتك`);
      for (const k of ["profile", "inventory", "store-items", "transactions"]) void qc.invalidateQueries({ queryKey: [k] });
    },
    onError: (e) => toast.error(errorText(e)),
  });
  const active = items.filter((i) => i.active);
  const offers = active.filter((i) => i.daily_offer);
  const list = active.filter((i) => kind === "all" || i.kind === kind);

  const card = (i: StoreItem) => {
    const price = i.sale_price ?? i.price;
    const has = owned.includes(i.id);
    const out = i.stock !== null && i.stock <= 0;
    return (
      <div key={i.id} className="flex flex-col rounded-2xl border border-border bg-card p-4 text-center transition hover:border-primary/60">
        <div className="mb-1 flex min-h-5 flex-wrap justify-center gap-1 text-[10px]">
          {i.daily_offer && <span className="rounded-full bg-destructive px-2 py-0.5 font-bold text-white">عرض اليوم</span>}
          {i.limited && <span className="rounded-full border border-primary/50 px-2 py-0.5 text-primary">محدود{i.stock !== null ? ` · باقي ${i.stock}` : ""}</span>}
        </div>
        <span className="text-5xl" aria-hidden>{i.icon}</span>
        <p className="mt-2 truncate font-bold">{i.name}</p>
        <p className="text-[11px] text-muted-foreground">{ITEM_KINDS.find((k) => k.key === i.kind)?.label}</p>
        <p className="mt-1 text-sm text-primary" dir="ltr">
          🪙 {formatCoins(price)} {i.sale_price !== null && <s className="text-xs text-muted-foreground">{formatCoins(i.price)}</s>}
        </p>
        <Button size="sm" className="mt-3 w-full bg-gold text-primary-foreground" aria-label={`شراء ${i.name}`}
          disabled={has || out || buy.isPending || price > me.coins} onClick={() => buy.mutate(i)}>
          {has ? "في حقيبتك ✓" : out ? "نفدت الكمية" : price > me.coins ? "رصيدك غير كافٍ" : "شراء"}
        </Button>
      </div>
    );
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-4xl font-bold text-gold" dir="ltr">ERMA Store</h1>
          <p className="text-sm text-muted-foreground">أي عنصر تشتريه يُضاف مباشرة إلى حقيبتك.</p>
        </div>
        <p className="shrink-0 rounded-full border border-primary/40 px-4 py-2 text-sm font-bold text-primary" dir="ltr">🪙 {formatCoins(me.coins)}</p>
      </div>
      {offers.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 font-display text-2xl font-bold text-gold">عروض اليوم</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{offers.map(card)}</div>
        </section>
      )}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
        {[{ key: "all", label: "الكل" }, ...ITEM_KINDS].map((c) => (
          <button key={c.key} type="button" onClick={() => setKind(c.key)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${kind === c.key ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-primary"}`}>
            {c.label}
          </button>
        ))}
      </div>
      {isLoading ? <p className="text-muted-foreground">جارٍ التحميل...</p> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{list.map(card)}</div>
      )}
    </main>
  );
}
