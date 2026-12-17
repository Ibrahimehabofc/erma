import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowRight, Ban, Flag, Gift, ImagePlus, Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  SQL_NULL, conversationsQuery, errorText, isOnline, profileQuery, profilesByIdQuery, unwrap, uploadMemberImage,
  type Message, type Profile,
} from "@/lib/social";
import { MemberGate } from "@/components/social/MemberGate";
import { MemberPicker } from "@/components/social/MemberPicker";
import { MemberAvatar, MemberName } from "@/components/social/MemberAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/chat")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { with?: string } => {
    const w = s["with"];
    return typeof w === "string" && UUID.test(w) ? { with: w } : {};
  },
  head: () => ({
    meta: [
      { title: "الشات | ERMA" },
      { name: "description", content: "محادثات خاصة بين أعضاء ERMA: رسائل نصية وصور وحالة الاتصال." },
      { property: "og:title", content: "الشات | ERMA" },
      { property: "og:description", content: "محادثات خاصة بين أعضاء ERMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  return <MemberGate>{(me) => <Chat me={me} />}</MemberGate>;
}

const messagesQuery = (meId: string, otherId: string) =>
  queryOptions({
    queryKey: ["messages", meId, otherId],
    queryFn: async (): Promise<Message[]> => {
      const rows = await unwrap(
        supabase.from("messages").select("*")
          .or(`and(sender_id.eq.${meId},recipient_id.eq.${otherId}),and(sender_id.eq.${otherId},recipient_id.eq.${meId})`)
          .order("created_at", { ascending: false }).order("id").limit(200),
      );
      return [...(rows ?? [])].reverse();
    },
    refetchInterval: 30_000,
  });

function stamp(iso: string): string {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return d.toLocaleString("ar-EG", sameDay ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function Chat({ me }: { me: Profile }) {
  const search = Route.useSearch();
  const otherId = search.with && search.with !== me.id ? search.with : undefined;
  const navigate = Route.useNavigate();
  const { data: convs = [], isLoading } = useQuery({ ...conversationsQuery(me.id), refetchInterval: 30_000 });
  const { data: people = [] } = useQuery(profilesByIdQuery(convs.map((c) => c.other_id)));
  const [picking, setPicking] = useState(false);
  const now = new Date();

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[320px_minmax(0,1fr)]">
        <aside className={`${otherId ? "hidden md:block" : ""} rounded-2xl border border-border bg-card p-3`}>
          <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <h1 className="font-display text-3xl font-bold text-gold">الشات</h1>
            <Button size="sm" className="bg-gold text-primary-foreground" onClick={() => setPicking(!picking)}>محادثة جديدة</Button>
          </div>
          {picking && (
            <div className="mb-3 rounded-xl border border-border p-2">
              <MemberPicker excludeId={me.id} onPick={(p) => { setPicking(false); void navigate({ to: ".", search: { with: p.id } }); }} />
            </div>
          )}
          {isLoading ? <p className="p-3 text-sm text-muted-foreground">جارٍ التحميل...</p> : convs.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">لا توجد محادثات بعد. اضغط «محادثة جديدة» واختر عضواً.</p>
          ) : (
            <ul className="space-y-1">
              {convs.map((c) => {
                const p = people.find((x) => x.id === c.other_id);
                if (!p) return null;
                return (
                  <li key={c.other_id}>
                    <Link to="/chat" search={{ with: c.other_id }}
                      className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-2 transition hover:bg-accent ${otherId === c.other_id ? "bg-primary/10" : ""}`}>
                      <MemberAvatar member={p} size={44} online={isOnline(p.last_seen, now)} />
                      <span className="min-w-0">
                        <MemberName member={p} />
                        <span className="block truncate text-xs text-muted-foreground" dir="auto">
                          {c.last_mine ? "أنت: " : ""}{c.last_image && !c.last_body ? "📷 صورة" : c.last_body}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        <span className="text-[10px] text-muted-foreground">{stamp(c.last_at)}</span>
                        {c.unread > 0 && <span className="rounded-full bg-destructive px-2 text-[11px] font-bold text-white" aria-label={`${c.unread} رسالة جديدة`}>{c.unread}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
        {otherId ? <Thread key={otherId} me={me} otherId={otherId} /> : (
          <div className="hidden place-items-center rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground md:grid">
            اختر محادثة من القائمة أو ابدأ محادثة جديدة.
          </div>
        )}
      </div>
    </main>
  );
}

function Thread({ me, otherId }: { me: Profile; otherId: string }) {
  const qc = useQueryClient();
  const navigate = Route.useNavigate();
  const { data: other, isLoading: loadingOther } = useQuery({ ...profileQuery(otherId), refetchInterval: 60_000 });
  const { data: messages = [] } = useQuery(messagesQuery(me.id, otherId));
  const { data: blocked = [] } = useQuery({
    queryKey: ["blocks", me.id],
    queryFn: async () => ((await unwrap(supabase.from("blocks").select("blocked_id").eq("blocker_id", me.id))) ?? []).map((b) => b.blocked_id),
  });
  const isBlocked = blocked.includes(otherId);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["messages"] });
    void qc.invalidateQueries({ queryKey: ["conversations"] });
  };

  const unread = messages.filter((m) => m.sender_id === otherId && m.read_at === null).length;
  useEffect(() => {
    if (unread === 0) return;
    void supabase.rpc("mark_read", { _other: otherId }).then(() => { void qc.invalidateQueries({ queryKey: ["conversations"] }); });
  }, [unread, otherId, qc]);
  useEffect(() => { bottom.current?.scrollIntoView({ block: "end" }); }, [messages.length]);

  const send = useMutation({
    mutationFn: async (v: { body: string; file: File | null }) => {
      const url = v.file ? await uploadMemberImage(me.id, v.file) : SQL_NULL;
      return unwrap(supabase.rpc("send_message", { _recipient: otherId, _body: v.body, _image_url: url }));
    },
    onSuccess: () => { setText(""); setFile(null); if (fileInput.current) fileInput.current.value = ""; refresh(); },
    onError: (e) => toast.error(errorText(e)),
  });
  const block = useMutation({
    mutationFn: async (on: boolean) => {
      const q = on
        ? supabase.from("blocks").insert({ blocker_id: me.id, blocked_id: otherId })
        : supabase.from("blocks").delete().eq("blocker_id", me.id).eq("blocked_id", otherId);
      await unwrap(q);
      return on;
    },
    onSuccess: (on) => { toast.success(on ? "تم حظر العضو" : "تم إلغاء الحظر"); void qc.invalidateQueries({ queryKey: ["blocks"] }); },
    onError: (e) => toast.error(errorText(e)),
  });
  const remove = useMutation({
    mutationFn: () => unwrap(supabase.rpc("delete_conversation", { _other: otherId })),
    onSuccess: () => { toast.success("تم حذف المحادثة"); refresh(); void navigate({ to: ".", search: {} }); },
    onError: (e) => toast.error(errorText(e)),
  });
  const report = useMutation({
    mutationFn: () => unwrap(supabase.from("reports").insert({ reporter_id: me.id, reported_id: otherId, reason: reason.trim() })),
    onSuccess: () => { toast.success("تم إرسال البلاغ للإدارة"); setReason(""); setReporting(false); },
    onError: (e) => toast.error(errorText(e)),
  });

  if (loadingOther) return <p className="p-10 text-center text-muted-foreground">جارٍ التحميل...</p>;
  if (!other) return <p className="p-10 text-center text-muted-foreground">العضو غير موجود.</p>;
  const online = isOnline(other.last_seen, new Date());
  const canSend = (text.trim() !== "" || file !== null) && !send.isPending;

  return (
    <section className="flex h-[calc(100dvh-11rem)] min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border bg-card" aria-label={`محادثة مع ${other.username}`}>
      <header className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-3 border-b border-border p-3">
        <Link to="/chat" search={{}} aria-label="رجوع إلى المحادثات" className="rounded-full p-2 text-muted-foreground hover:text-primary md:hidden"><ArrowRight className="size-5" /></Link>
        <span className="max-md:col-start-2 md:col-span-2"><MemberAvatar member={other} size={44} online={online} /></span>
        <div className="min-w-0">
          <MemberName member={other} />
          <p className="text-xs text-muted-foreground">{online ? "متصل الآن" : other.last_seen ? `آخر ظهور ${stamp(other.last_seen)}` : "غير متصل"}</p>
        </div>
        <div className="col-span-3 flex flex-wrap gap-1">
          <Link to="/gifts" search={{ to: other.id }} className="inline-flex items-center gap-1 rounded-full border border-primary/40 px-3 py-1 text-xs text-primary hover:bg-primary/10"><Gift className="size-3.5" /> هدية</Link>
          <Button size="sm" variant="ghost" className="h-7 text-xs" disabled={block.isPending} onClick={() => block.mutate(!isBlocked)}><Ban /> {isBlocked ? "إلغاء الحظر" : "حظر"}</Button>
          <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setReporting(true)}><Flag /> إبلاغ</Button>
          <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive" disabled={remove.isPending}
            onClick={() => { if (confirm("حذف هذه المحادثة من عندك؟")) remove.mutate(); }}><Trash2 /> حذف المحادثة</Button>
        </div>
      </header>
      <div className="flex-1 space-y-2 overflow-y-auto p-3" data-testid="messages">
        {messages.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">لا توجد رسائل. اكتب أول رسالة.</p>}
        {messages.map((m) => {
          const mine = m.sender_id === me.id;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-start" : "justify-end"}`}>
              <div className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm ${mine ? "bg-primary/20 text-foreground" : "bg-muted"}`}>
                {m.image_url && <a href={m.image_url} target="_blank" rel="noreferrer"><img src={m.image_url} alt="صورة مرسلة" className="mb-1 max-h-64 rounded-xl object-contain" /></a>}
                {m.body && <p className="whitespace-pre-wrap break-words" dir="auto">{m.body}</p>}
                <p className="mt-1 text-[10px] text-muted-foreground">{stamp(m.created_at)}{mine ? (m.read_at ? " · قُرئت" : " · أُرسلت") : ""}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      {isBlocked ? (
        <p className="border-t border-border p-4 text-center text-sm text-muted-foreground">أنت حظرت هذا العضو. ألغِ الحظر لتتمكن من مراسلته.</p>
      ) : (
        <form className="border-t border-border p-3" onSubmit={(e) => { e.preventDefault(); if (canSend) send.mutate({ body: text, file }); }}>
          {file && (
            <p className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-1 text-xs">
              <span className="truncate">📷 {file.name}</span>
              <button type="button" className="shrink-0 text-destructive" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ""; }}>إزالة</button>
            </p>
          )}
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <Button type="button" size="icon" variant="outline" aria-label="إرفاق صورة" onClick={() => fileInput.current?.click()}><ImagePlus /></Button>
            <Input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="اكتب رسالة..." aria-label="نص الرسالة" dir="auto" />
            <Button type="submit" size="icon" className="bg-gold text-primary-foreground" aria-label="إرسال" disabled={!canSend}><Send /></Button>
          </div>
        </form>
      )}
      <Dialog open={reporting} onOpenChange={setReporting}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">الإبلاغ عن إساءة</DialogTitle>
            <DialogDescription>اكتب سبب البلاغ عن {other.username}، وستراجعه الإدارة.</DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); report.mutate(); }}>
            <Textarea required maxLength={1000} rows={4} value={reason} onChange={(e) => setReason(e.target.value)} aria-label="سبب البلاغ" />
            <Button type="submit" disabled={report.isPending || reason.trim() === ""} className="w-full bg-gold text-primary-foreground">إرسال البلاغ</Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
