import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, ScrollText, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { constitutionQuery, nextArticleNumber, type Article } from "@/lib/constitution";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function ConstitutionAdmin() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery(constitutionQuery);
  const [editing, setEditing] = useState<Article | "new" | null>(null);

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("constitution_articles").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { toast.success("تم حذف المادة"); void qc.invalidateQueries({ queryKey: ["constitution"] }); },
    onError: () => toast.error("تعذّر الحذف"),
  });

  return (
    <section>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-display text-3xl font-bold text-gold"><ScrollText className="shrink-0" /> الدستور</h2>
          <p className="text-sm text-muted-foreground">المواد التي تضيفها هنا تظهر للجميع في صفحة «نظام الدولة». المالك فقط يستطيع التعديل.</p>
        </div>
        <Button onClick={() => setEditing("new")} className="shrink-0 bg-gold text-primary-foreground"><Plus /> إضافة مادة</Button>
      </div>
      {isLoading ? <p className="text-muted-foreground">جارٍ التحميل...</p> : data.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">لا توجد مواد بعد. اضغط «إضافة مادة» لتبدأ.</p>
      ) : (
        <div className="space-y-3">
          {data.map((a) => (
            <div key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-xl border border-border bg-card p-4">
              <div className="min-w-0">
                <p className="font-bold text-primary">المادة {a.number}{a.title ? ` · ${a.title}` : ""}</p>
                <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">{a.body}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button size="icon" variant="ghost" aria-label={`تعديل المادة ${a.number}`} onClick={() => setEditing(a)}><Pencil /></Button>
                <Button size="icon" variant="ghost" aria-label={`حذف المادة ${a.number}`} className="text-destructive"
                  onClick={() => { if (confirm(`حذف المادة ${a.number}؟`)) del.mutate(a.id); }}><Trash2 /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-display text-2xl">{editing === "new" ? "إضافة مادة" : "تعديل المادة"}</DialogTitle></DialogHeader>
          {editing !== null && (
            <ArticleForm key={editing === "new" ? "new" : editing.id} article={editing === "new" ? null : editing}
              nextNumber={nextArticleNumber(data)} onDone={() => setEditing(null)} />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function ArticleForm({ article, nextNumber, onDone }: { article: Article | null; nextNumber: number; onDone: () => void }) {
  const qc = useQueryClient();
  const [number, setNumber] = useState(String(article?.number ?? nextNumber));
  const [title, setTitle] = useState(article?.title ?? "");
  const [body, setBody] = useState(article?.body ?? "");

  const save = useMutation({
    mutationFn: async () => {
      const row = { number: Math.max(1, Math.round(Number(number)) || 1), title: title.trim(), body: body.trim() };
      const { error } = article
        ? await supabase.from("constitution_articles").update(row).eq("id", article.id)
        : await supabase.from("constitution_articles").insert(row);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { toast.success("تم الحفظ"); void qc.invalidateQueries({ queryKey: ["constitution"] }); onDone(); },
    onError: () => toast.error("تعذّر الحفظ"),
  });

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      <div className="space-y-2"><Label htmlFor="art-number">رقم المادة</Label><Input id="art-number" type="number" min={1} required dir="ltr" value={number} onChange={(e) => setNumber(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="art-title">عنوان المادة (اختياري)</Label><Input id="art-title" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="art-body">نص المادة</Label><Textarea id="art-body" rows={8} required value={body} onChange={(e) => setBody(e.target.value)} /></div>
      <Button type="submit" disabled={save.isPending} className="w-full bg-gold text-primary-foreground">{save.isPending ? "جارٍ الحفظ..." : "حفظ"}</Button>
    </form>
  );
}
