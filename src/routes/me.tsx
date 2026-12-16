import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  COIN, EQUIPPABLE, ITEM_KINDS, SQL_NULL, TX_KINDS, errorText, formatCoins, formatCountdown, inventoryQuery, levelProgress,
  levelsQuery, secondsToNextReward, storeItemsQuery, unwrap, uploadMemberImage, type Profile,
} from "@/lib/social";
import { MemberGate } from "@/components/social/MemberGate";
import { MemberAvatar, MemberName } from "@/components/social/MemberAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/me")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "حسابي | ERMA" },
      { name: "description", content: "رصيدك من العملات الذهبية، الكاريزما، المستوى، الحقيبة والمكافآت اليومية في ERMA." },
      { property: "og:title", content: "حسابي | ERMA" },
      { property: "og:description", content: "رصيدك، مستواك، حقيبتك ومكافآتك اليومية في ERMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MePage,
});

function MePage() {
  return <MemberGate>{(me) => <Me me={me} />}</MemberGate>;
}

const when = (iso: string) => new Date(iso).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });

function Me({ me }: { me: Profile }) {
  const { data: levels = [] } = useQuery(levelsQuery);
  const prog = levelProgress(levels, me.charisma, me.level);
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-gold">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
          <MemberAvatar member={me} size={84} />
          <div className="min-w-0 space-y-2">
            <MemberName member={me} big />
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl border border-border bg-background/50 p-3">
                <p className="text-xs text-muted-foreground">الرصيد</p>
                <p className="truncate font-bold text-primary" data-testid="my-coins" dir="ltr">🪙 {formatCoins(me.coins)}</p>
                <p className="text-[11px] text-muted-foreground">{COIN}</p>
              </div>
              <div className="rounded-xl border border-border bg-background/50 p-3">
                <p className="text-xs text-muted-foreground">الكاريزما</p>
                <p className="truncate font-bold text-primary" data-testid="my-charisma" dir="ltr">✨ {formatCoins(me.charisma)}</p>
                <p className="text-[11px] text-muted-foreground">المستوى {prog.level} من 21</p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <div className="h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.round(prog.percent)} aria-valuemin={0} aria-valuemax={100} aria-label="التقدم للمستوى التالي">
            <div className="h-full bg-gold transition-all" style={{ width: `${prog.percent}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {prog.next ? <>باقي <b className="text-primary" dir="ltr">{formatCoins(prog.remaining)}</b> كاريزما للوصول إلى {prog.next.icon} {prog.next.name}</> : "وصلت إلى أعلى مستوى 👑"}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/gifts" className="rounded-full bg-gold px-5 py-2 text-sm font-bold text-primary-foreground">🎁 أرسل هدية</Link>
          <Link to="/store" className="rounded-full border border-primary/40 px-5 py-2 text-sm text-primary">🛍️ المتجر</Link>
          <Link to="/chat" className="rounded-full border border-primary/40 px-5 py-2 text-sm text-primary">💬 الشات</Link>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => supabase.auth.signOut()}>تسجيل الخروج</Button>
        </div>
      </section>

      <Daily />

      <Tabs defaultValue="bag" dir="rtl">
        <TabsList className="mb-4 flex h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="bag">الحقيبة</TabsTrigger>
          <TabsTrigger value="received">هداياي</TabsTrigger>
          <TabsTrigger value="gifts">سجل الهدايا</TabsTrigger>
          <TabsTrigger value="tx">المعاملات</TabsTrigger>
          <TabsTrigger value="claims">سجل المكافآت</TabsTrigger>
          <TabsTrigger value="edit">تعديل الحساب</TabsTrigger>
        </TabsList>
        <TabsContent value="bag"><Bag me={me} /></TabsContent>
        <TabsContent value="received"><Received me={me} /></TabsContent>
        <TabsContent value="gifts"><GiftLog me={me} /></TabsContent>
        <TabsContent value="tx"><Transactions me={me} /></TabsContent>
        <TabsContent value="claims"><Claims me={me} /></TabsContent>
        <TabsContent value="edit"><Edit me={me} /></TabsContent>
      </Tabs>
    </main>
  );
}

type DailyStatus = { claimed_today: boolean; next_day: number; last_day: number };

function Daily() {
  const qc = useQueryClient();
  const { data: rewards = [] } = useQuery({
    queryKey: ["daily-rewards"],
    queryFn: async () => (await unwrap(supabase.from("daily_rewards").select("*").order("day"))) ?? [],
  });
  const { data: status } = useQuery({
    queryKey: ["daily-status"],
    queryFn: async () => (await unwrap(supabase.rpc("daily_status"))) as unknown as DailyStatus,
  });
  const [left, setLeft] = useState(() => secondsToNextReward(new Date()));
  useEffect(() => {
    const t = setInterval(() => {
      const s = secondsToNextReward(new Date());
      setLeft(s);
      if (s >= 86399) void qc.invalidateQueries({ queryKey: ["daily-status"] });
    }, 1000);
    return () => clearInterval(t);
  }, [qc]);
  const claim = useMutation({
    mutationFn: async () => (await unwrap(supabase.rpc("claim_daily_reward"))) as unknown as { day: number; coins: number; item: string | null },
    onSuccess: (r) => {
      toast.success(`استلمت ${r.coins} ${COIN}${r.item ? ` + ${r.item}` : ""} 🎉`);
      for (const k of ["daily-status", "profile", "inventory", "transactions", "claims"]) void qc.invalidateQueries({ queryKey: [k] });
    },
    onError: (e) => { toast.error(errorText(e)); void qc.invalidateQueries({ queryKey: ["daily-status"] }); },
  });
  const claimed = status?.claimed_today ?? false;
  const current = status ? (claimed ? status.last_day : status.next_day) : 0;
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold text-gold">المكافأة اليومية</h2>
          <p className="text-xs text-muted-foreground">
            {claimed ? <>المكافأة القادمة بعد <b className="text-primary" dir="ltr" data-testid="daily-countdown">{formatCountdown(left)}</b></> : "مكافأة اليوم جاهزة. لو فاتك يوم تبدأ من اليوم الأول."}
          </p>
        </div>
        <Button className="shrink-0 bg-gold text-primary-foreground" disabled={!status || claimed || claim.isPending} onClick={() => claim.mutate()}>
          {claimed ? "تم الاستلام ✓" : claim.isPending ? "جارٍ..." : "استلم المكافأة"}
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {rewards.map((r) => {
          const done = claimed ? r.day <= current : r.day < current;
          const isNow = !claimed && r.day === current;
          return (
            <div key={r.day} className={`rounded-xl border p-2 text-center text-xs ${isNow ? "border-primary bg-primary/15" : done ? "border-border bg-muted/40 opacity-60" : "border-border bg-background/40"}`}>
              <p className="text-muted-foreground">اليوم {r.day}</p>
              <p className="font-bold text-primary" dir="ltr">🪙 {r.coins}</p>
              {r.item_id && <p className="text-[10px]">+ إطار 🖼️</p>}
              {done && <p className="text-[10px]">✓</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Empty({ children }: { children: string }) {
  return <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{children}</p>;
}

function Bag({ me }: { me: Profile }) {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery(storeItemsQuery);
  const { data: owned = [] } = useQuery(inventoryQuery(me.id));
  const equipped = [me.frame_id, me.avatar_item_id, me.decoration_id, me.title_id];
  const equip = useMutation({
    mutationFn: (v: { id: string; on: boolean }) => unwrap(supabase.rpc("equip_item", { _item_id: v.id, _on: v.on })),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["profile"] }); },
    onError: (e) => toast.error(errorText(e)),
  });
  const mine = items.filter((i) => owned.includes(i.id));
  if (mine.length === 0) return <Empty>حقيبتك فاضية. اشترِ من المتجر أو استلم إطار اليوم السابع.</Empty>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {mine.map((i) => {
        const on = equipped.includes(i.id);
        return (
          <div key={i.id} className={`rounded-xl border bg-card p-3 text-center ${on ? "border-primary" : "border-border"}`}>
            <div className="text-4xl" aria-hidden>{i.icon}</div>
            <p className="mt-1 truncate text-sm font-bold">{i.name}</p>
            <p className="text-[11px] text-muted-foreground">{ITEM_KINDS.find((k) => k.key === i.kind)?.label}</p>
            {EQUIPPABLE.includes(i.kind) && (
              <Button size="sm" variant={on ? "outline" : "default"} className="mt-2 w-full" disabled={equip.isPending} onClick={() => equip.mutate({ id: i.id, on: !on })}>
                {on ? "إزالة" : "استخدام"}
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Received({ me }: { me: Profile }) {
  const { data = [] } = useQuery({ queryKey: ["gift-bag", me.id], queryFn: () => unwrap(supabase.rpc("gift_bag", { _user: me.id })) });
  if (data.length === 0) return <Empty>لم تستلم هدايا بعد.</Empty>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {data.map((g) => (
        <div key={g.gift_name} className="rounded-xl border border-border bg-card p-3 text-center">
          <div className="text-4xl" aria-hidden>{g.gift_emoji}</div>
          <p className="truncate text-sm font-bold">{g.gift_name}</p>
          <p className="text-xs text-primary" dir="ltr">×{formatCoins(g.quantity)}</p>
          <p className="text-[11px] text-muted-foreground" dir="ltr">✨ {formatCoins(g.charisma)}</p>
        </div>
      ))}
    </div>
  );
}

function GiftLog({ me }: { me: Profile }) {
  const { data = [] } = useQuery({
    queryKey: ["gift-sends", me.id],
    queryFn: async () => (await unwrap(supabase.from("gift_sends").select("*").or(`sender_id.eq.${me.id},recipient_id.eq.${me.id}`).order("created_at", { ascending: false }).order("id").limit(100))) ?? [],
  });
  if (data.length === 0) return <Empty>لا توجد هدايا مرسلة أو مستلمة بعد.</Empty>;
  return (
    <div className="space-y-2">
      {data.map((g) => (
        <div key={g.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-3 text-sm">
          <span className="text-3xl" aria-hidden>{g.gift_emoji}</span>
          <div className="min-w-0">
            <p className="truncate font-bold">{g.gift_name} <span dir="ltr">×{formatCoins(g.quantity)}</span></p>
            <p className="truncate text-xs text-muted-foreground" dir="auto">{g.sender_id === me.id ? `أرسلتها إلى ${g.recipient_id === me.id ? "نفسك" : g.recipient_name}` : `من ${g.sender_name}`} · {when(g.created_at)}</p>
          </div>
          <div className="shrink-0 text-left text-xs" dir="ltr">
            <p className="text-primary">🪙 {formatCoins(g.total)}</p>
            <p className="text-muted-foreground">✨ {formatCoins(g.charisma)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Transactions({ me }: { me: Profile }) {
  const { data = [] } = useQuery({
    queryKey: ["transactions", me.id],
    queryFn: async () => (await unwrap(supabase.from("transactions").select("*").eq("user_id", me.id).order("created_at", { ascending: false }).order("id").limit(100))) ?? [],
  });
  if (data.length === 0) return <Empty>لا توجد معاملات بعد.</Empty>;
  return (
    <div className="space-y-2">
      {data.map((t) => (
        <div key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-3 text-sm">
          <div className="min-w-0">
            <p className="truncate font-bold">{TX_KINDS[t.kind] ?? t.kind}</p>
            <p className="truncate text-xs text-muted-foreground" dir="auto">{t.note ? `${t.note} · ` : ""}{when(t.created_at)}</p>
          </div>
          <div className="shrink-0 text-left text-xs" dir="ltr">
            <p className={t.amount < 0 ? "text-destructive" : "text-primary"}>{t.amount > 0 ? "+" : ""}{formatCoins(t.amount)} 🪙</p>
            {t.charisma_delta !== 0 && <p className="text-muted-foreground">{t.charisma_delta > 0 ? "+" : ""}{formatCoins(t.charisma_delta)} ✨</p>}
            <p className="text-muted-foreground">= {formatCoins(t.balance_after)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Claims({ me }: { me: Profile }) {
  const { data = [] } = useQuery({
    queryKey: ["claims", me.id],
    queryFn: async () => (await unwrap(supabase.from("daily_claims").select("*").eq("user_id", me.id).order("claim_date", { ascending: false }).limit(60))) ?? [],
  });
  if (data.length === 0) return <Empty>لم تستلم أي مكافأة يومية بعد.</Empty>;
  return (
    <div className="space-y-2">
      {data.map((c) => (
        <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-3 text-sm">
          <p className="min-w-0 truncate">اليوم {c.day_number}{c.item_name ? ` · ${c.item_name}` : ""} <span className="text-xs text-muted-foreground" dir="ltr">· {c.claim_date}</span></p>
          <p className="shrink-0 text-primary" dir="ltr">+{c.coins} 🪙</p>
        </div>
      ))}
    </div>
  );
}

function Edit({ me }: { me: Profile }) {
  const qc = useQueryClient();
  const [username, setUsername] = useState(me.username);
  const [file, setFile] = useState<File | null>(null);
  const save = useMutation({
    mutationFn: async (removeAvatar: boolean) => {
      const url = removeAvatar ? "" : file ? await uploadMemberImage(me.id, file) : SQL_NULL;
      await unwrap(supabase.rpc("update_my_profile", { _username: username, _avatar_url: url }));
    },
    onSuccess: () => { toast.success("تم حفظ بياناتك"); setFile(null); void qc.invalidateQueries({ queryKey: ["profile"] }); },
    onError: (e) => toast.error(e instanceof Error && e.message === "TOO_BIG" ? "الصورة أكبر من 5 ميجابايت" : e instanceof Error && e.message === "NOT_IMAGE" ? "الملف ليس صورة" : errorText(e)),
  });
  return (
    <form className="space-y-4 rounded-xl border border-border bg-card p-5" onSubmit={(e) => { e.preventDefault(); save.mutate(false); }}>
      <div className="space-y-2">
        <Label htmlFor="username">اسم المستخدم</Label>
        <Input id="username" required minLength={3} maxLength={24} value={username} onChange={(e) => setUsername(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="avatar">صورة الحساب</Label>
        <Input id="avatar" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={save.isPending} className="bg-gold text-primary-foreground">{save.isPending ? "جارٍ الحفظ..." : "حفظ"}</Button>
        {me.avatar_url && <Button type="button" variant="outline" disabled={save.isPending} onClick={() => save.mutate(true)}>حذف الصورة</Button>}
      </div>
    </form>
  );
}
