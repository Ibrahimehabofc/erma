import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { suggestProfession } from "@/lib/profession.functions";
import { supabase } from "@/integrations/supabase/client";
import { artworksQuery, filterArtworks, uploadArtworkImage, type Artwork } from "@/lib/artworks";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarketAdmin } from "@/components/market/MarketAdmin";
import { ActivityLog } from "@/components/market/ActivityLog";
import { ConstitutionAdmin } from "@/components/ConstitutionAdmin";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "لوحة التحكم | ERMA" },
      { name: "description", content: "إدارة الأعمال الفنية في ERMA." },
      { property: "og:title", content: "لوحة التحكم | ERMA" },
      { property: "og:description", content: "إدارة الأعمال الفنية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

type State = "loading" | "out" | "notadmin" | "admin";

function Admin() {
  const navigate = useNavigate();
  const [state, setState] = useState<State>("loading");
  const [owner, setOwner] = useState(false);

  useEffect(() => {
    async function check(userId: string | undefined) {
      if (!userId) return setState("out");
      const { data } = await supabase.from("user_roles").select("role, is_owner").eq("user_id", userId).eq("role", "admin");
      setOwner(data?.some((r) => r.is_owner) ?? false);
      setState(data && data.length > 0 ? "admin" : "notadmin");
    }
    supabase.auth.getSession().then(({ data }) => check(data.session?.user.id));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { void check(s?.user.id); });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (state === "out") navigate({ to: "/login" }); }, [state, navigate]);

  return (
    <div className="min-h-screen bg-hero">
      <SiteHeader />
      {state === "loading" || state === "out" ? (
        <p className="p-16 text-center text-muted-foreground">جارٍ التحميل...</p>
      ) : state === "notadmin" ? (
        <div className="p-16 text-center">
          <p className="mb-4">هذا الحساب لا يملك صلاحيات المشرف.</p>
          <Button variant="outline" onClick={() => supabase.auth.signOut()}>تسجيل الخروج</Button>
        </div>
      ) : (
        <Dashboard owner={owner} />
      )}
    </div>
  );
}

function Dashboard({ owner }: { owner: boolean }) {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery(artworksQuery);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Artwork | "new" | null>(null);

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("artworks").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { toast.success("تم حذف العمل"); void qc.invalidateQueries({ queryKey: ["artworks"] }); },
    onError: () => toast.error("تعذّر الحذف"),
  });

  const list = filterArtworks(data, q);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-bold text-gold" dir="ltr">ADMIN PANEL</h1>
          <p className="text-sm text-muted-foreground">لوحة التحكم · {owner ? "المالك" : "مشرف"}</p>
        </div>
        <Button variant="outline" onClick={() => supabase.auth.signOut()}><LogOut /> خروج</Button>
      </div>
      <Tabs defaultValue="market" dir="rtl">
        <TabsList className="mb-6 flex h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="market"><span dir="ltr">ERMA MARKET</span>&nbsp;· الإعلانات</TabsTrigger>
          <TabsTrigger value="artworks">الرسومات</TabsTrigger>
          <TabsTrigger value="log"><span dir="ltr">ACTIVITY LOG</span>&nbsp;· سجل العمليات</TabsTrigger>
          {owner && <TabsTrigger value="constitution">الدستور</TabsTrigger>}
          {owner && <TabsTrigger value="admins">المشرفون</TabsTrigger>}
        </TabsList>
        <TabsContent value="market"><MarketAdmin /></TabsContent>
        <TabsContent value="log"><ActivityLog /></TabsContent>
        {owner && <TabsContent value="constitution"><ConstitutionAdmin /></TabsContent>}
        {owner && <TabsContent value="admins"><Admins /></TabsContent>}
        <TabsContent value="artworks">
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالاسم أو الرقم التعريفي" className="bg-card/70" />
        <Button onClick={() => setEditing("new")} className="bg-gold text-primary-foreground"><Plus /> إضافة عمل</Button>
      </div>
      {isLoading ? <p className="text-muted-foreground">جارٍ التحميل...</p> : list.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">لا توجد أعمال.</p>
      ) : (
        <div className="space-y-3">
          {list.map((a) => (
            <div key={a.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border bg-card p-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                {a.image_url && <img src={a.image_url} alt={a.name} className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0">
                <p className="truncate font-bold">{a.name}</p>
                <p className="truncate text-xs text-primary" dir="ltr">ID: {a.code}</p>
                {a.profession && <p className="truncate text-xs text-muted-foreground">المهنة: {a.profession}</p>}
              </div>
              <div className="flex shrink-0 gap-1">
                <Button size="icon" variant="ghost" aria-label="تعديل" onClick={() => setEditing(a)}><Pencil /></Button>
                <Button size="icon" variant="ghost" aria-label="حذف" className="text-destructive"
                  onClick={() => { if (confirm(`حذف "${a.name}"؟`)) del.mutate(a.id); }}><Trash2 /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-display text-2xl">{editing === "new" ? "إضافة عمل فني" : "تعديل العمل الفني"}</DialogTitle></DialogHeader>
          {editing !== null && <ArtworkForm key={editing === "new" ? "new" : editing.id} artwork={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
        </TabsContent>
      </Tabs>
      <p className="mt-10 text-center text-sm"><Link to="/" className="text-muted-foreground hover:text-primary">عرض الصفحة الرئيسية</Link></p>
    </main>
  );
}

function ArtworkForm({ artwork, onDone }: { artwork: Artwork | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(artwork?.name ?? "");
  const [code, setCode] = useState(artwork?.code ?? "");
  const [profession, setProfession] = useState(artwork?.profession ?? "");
  const [description, setDescription] = useState(artwork?.description ?? "");
  const [file, setFile] = useState<File | null>(null);
  const preview = file ? URL.createObjectURL(file) : artwork?.image_url;
  const suggestFn = useServerFn(suggestProfession);
  const suggest = useMutation({
    mutationFn: () => suggestFn({ data: { name: name.trim(), description: description.trim(), ...(artwork ? { artworkId: artwork.id } : {}) } }),
    onSuccess: (r) => {
      if (r.error === null) { setProfession(r.suggestion); toast.success("تم وضع الاقتراح كمسودة — عدّله كما تريد ثم احفظ"); }
      else toast.error(r.error === "credits" ? "رصيد الذكاء الاصطناعي غير كافٍ" : r.error === "busy" ? "الخدمة مشغولة، حاول بعد قليل" : "تعذّر اقتراح المهنة");
    },
    onError: () => toast.error("تعذّر اقتراح المهنة"),
  });

  const save = useMutation({
    mutationFn: async () => {
      let image_url = artwork?.image_url ?? null;
      if (file) image_url = await uploadArtworkImage(file);
      const row = { name: name.trim(), code: code.trim(), profession: profession.trim(), description: description.trim(), image_url };
      const { error } = artwork
        ? await supabase.from("artworks").update(row).eq("id", artwork.id)
        : await supabase.from("artworks").insert(row);
      if (error) throw new Error(error.code === "23505" ? "dup" : error.message);
    },
    onSuccess: () => { toast.success("تم الحفظ"); void qc.invalidateQueries({ queryKey: ["artworks"] }); onDone(); },
    onError: (e) => toast.error(e.message === "dup" ? "الرقم التعريفي مستخدم مسبقاً" : "تعذّر الحفظ"),
  });

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      <div className="space-y-2"><Label htmlFor="name">اسم العمل</Label><Input id="name" required value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="code">الرقم التعريفي</Label><Input id="code" required dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ERMA-001" /></div>
      <div className="space-y-2">
        <Label htmlFor="profession">المهنة</Label>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Input id="profession" value={profession} onChange={(e) => setProfession(e.target.value)} placeholder="مثال: طبيب" />
          <Button type="button" variant="outline" className="shrink-0" disabled={suggest.isPending || !name.trim()} onClick={() => suggest.mutate()}>
            <Sparkles /> {suggest.isPending ? "جارٍ الاقتراح..." : "اقترح بالذكاء الاصطناعي"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">الاقتراح مسودة فقط؛ لا يُحفظ إلا بعد الضغط على «حفظ».</p>
      </div>
      <div className="space-y-2"><Label htmlFor="desc">الوصف</Label><Textarea id="desc" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} /></div>
      <div className="space-y-2">
        <Label htmlFor="img">صورة العمل</Label>
        <Input id="img" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {preview && <img src={preview} alt="معاينة" className="mt-2 max-h-48 rounded-lg object-contain" />}
      </div>
      <Button type="submit" disabled={save.isPending} className="w-full bg-gold text-primary-foreground">{save.isPending ? "جارٍ الحفظ..." : "حفظ"}</Button>
    </form>
  );
}

function Admins() {
  const qc = useQueryClient();
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_accounts");
      if (error) throw new Error(error.message);
      return data;
    },
  });
  const toggle = useMutation({
    mutationFn: async (v: { user_id: string; make: boolean }) => {
      const { error } = await supabase.rpc("set_admin", { _user_id: v.user_id, _make: v.make });
      if (error) throw new Error(error.message);
    },
    onSuccess: (_d, v) => {
      toast.success(v.make ? "تمت إضافة المشرف" : "تمت إزالة صلاحية المشرف");
      void qc.invalidateQueries({ queryKey: ["accounts"] });
    },
    onError: () => toast.error("تعذّر تعديل الصلاحية"),
  });

  return (
    <section>
      <h2 className="mb-2 flex items-center gap-2 font-display text-3xl font-bold text-gold"><ShieldCheck /> المشرفون</h2>
      <p className="mb-5 text-sm text-muted-foreground">
        هذه كل الحسابات المسجّلة في الموقع. لإضافة مشرف جديد، اطلب منه أولاً إنشاء حساب من صفحة الدخول، ثم اضغط «اجعله مشرفاً».
      </p>
      {isLoading ? <p className="text-muted-foreground">جارٍ التحميل...</p> : isError ? (
        <p className="text-destructive">تعذّر تحميل الحسابات.</p>
      ) : (
        <div className="space-y-3">
          {data.map((u) => (
            <div key={u.user_id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-3">
              <div className="min-w-0">
                <p className="truncate text-sm" dir="ltr">{u.email}</p>
                <p className="text-xs text-primary">{u.is_owner ? "المالك" : u.is_admin ? "مشرف" : "حساب عادي"}</p>
              </div>
              {u.is_owner ? null : u.is_admin ? (
                <Button size="sm" variant="outline" className="shrink-0 text-destructive" disabled={toggle.isPending}
                  onClick={() => { if (confirm(`إزالة صلاحية المشرف من ${u.email}؟`)) toggle.mutate({ user_id: u.user_id, make: false }); }}>
                  إزالة الصلاحية
                </Button>
              ) : (
                <Button size="sm" className="shrink-0 bg-gold text-primary-foreground" disabled={toggle.isPending}
                  onClick={() => toggle.mutate({ user_id: u.user_id, make: true })}>
                  اجعله مشرفاً
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
