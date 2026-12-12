import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { uploadArtworkImage } from "@/lib/artworks";
import {
  KIND, SECTIONS, STATUS, STATUS_KEYS, TIER, filterListings, formatPrice, listingsQuery, sectionByKey,
  type ItemKind, type Listing, type SectionKey, type Status, type Tier,
} from "@/lib/market";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DateText, StatusBadge } from "./ListingCard";

const selectClass = "h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground [&>option]:bg-card";

function invalidate(qc: ReturnType<typeof useQueryClient>) {
  void qc.invalidateQueries({ queryKey: ["listings"] });
  void qc.invalidateQueries({ queryKey: ["activity-log"] });
}

export function MarketAdmin() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery(listingsQuery());
  const [q, setQ] = useState("");
  const [section, setSection] = useState<SectionKey | "all">("all");
  const [editing, setEditing] = useState<Listing | "new" | null>(null);

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("listings").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { toast.success("تم حذف الإعلان"); invalidate(qc); },
    onError: () => toast.error("تعذّر الحذف"),
  });

  const list = filterListings(data, q).filter((l) => section === "all" || l.section === section);

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في الإعلانات" aria-label="بحث في الإعلانات" className="bg-card/70" />
        <select aria-label="القسم" value={section} onChange={(e) => setSection(e.target.value as SectionKey | "all")} className={selectClass}>
          <option value="all">كل الأقسام</option>
          {SECTIONS.map((s) => <option key={s.key} value={s.key}>{s.en} — {s.ar}</option>)}
        </select>
        <Button onClick={() => setEditing("new")} className="bg-gold text-primary-foreground"><Plus /> إضافة إعلان</Button>
      </div>
      {isLoading ? <p className="text-muted-foreground">جارٍ التحميل...</p> : list.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">لا توجد إعلانات.</p>
      ) : (
        <div className="space-y-3">
          {list.map((l) => (
            <div key={l.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border bg-card p-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                {l.image_url && <img src={l.image_url} alt={l.name} className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 space-y-1">
                <p className="truncate font-bold">{l.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  <span dir="ltr">{sectionByKey(l.section)?.en}</span>
                  {l.id_number ? <> · <span dir="ltr" className="text-primary">ID: {l.id_number}</span></> : null}
                  {" · "}{formatPrice(l.price)}{" · "}<DateText iso={l.created_at} />
                </p>
                <StatusBadge status={l.status} />
              </div>
              <div className="flex shrink-0 gap-1">
                <Button size="icon" variant="ghost" aria-label={`تعديل ${l.name}`} onClick={() => setEditing(l)}><Pencil /></Button>
                <Button size="icon" variant="ghost" aria-label={`حذف ${l.name}`} className="text-destructive"
                  onClick={() => { if (confirm(`حذف "${l.name}"؟`)) del.mutate(l.id); }}><Trash2 /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{editing === "new" ? "إضافة إعلان" : "تعديل الإعلان"}</DialogTitle>
            <DialogDescription className="sr-only">نموذج بيانات الإعلان</DialogDescription>
          </DialogHeader>
          {editing !== null && <ListingForm key={editing === "new" ? "new" : editing.id} listing={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function ListingForm({ listing, onDone }: { listing: Listing | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [section, setSection] = useState<SectionKey>(listing?.section ?? "id");
  const [itemKind, setItemKind] = useState<ItemKind>(listing?.item_kind ?? "id");
  const [name, setName] = useState(listing?.name ?? "");
  const [idNumber, setIdNumber] = useState(listing?.id_number ?? "");
  const [tier, setTier] = useState<Tier>(listing?.tier ?? "normal");
  const [area, setArea] = useState(listing?.area ?? "");
  const [location, setLocation] = useState(listing?.location ?? "");
  const [price, setPrice] = useState(listing ? String(listing.price) : "");
  const [highestBid, setHighestBid] = useState(listing?.highest_bid != null ? String(listing.highest_bid) : "");
  const [endsAt, setEndsAt] = useState(toLocalInput(listing?.ends_at ?? null));
  const [description, setDescription] = useState(listing?.description ?? "");
  const [status, setStatus] = useState<Status>(listing?.status ?? "available");
  const [file, setFile] = useState<File | null>(null);
  const preview = file ? URL.createObjectURL(file) : listing?.image_url;

  const isAuction = section === "auction";
  const kind: ItemKind = isAuction ? itemKind : section;
  const showId = kind === "id";
  const showLand = kind === "land";
  const showLocation = kind !== "id";

  const save = useMutation({
    mutationFn: async () => {
      let image_url = listing?.image_url ?? null;
      if (file) image_url = await uploadArtworkImage(file);
      const row = {
        section,
        item_kind: isAuction ? itemKind : null,
        name: name.trim(),
        id_number: showId ? idNumber.trim() || null : null,
        tier: section === "id" ? tier : "normal",
        area: showLand ? area.trim() || null : null,
        location: showLocation ? location.trim() || null : null,
        price: Number(price),
        highest_bid: isAuction && highestBid !== "" ? Number(highestBid) : null,
        ends_at: isAuction && endsAt ? new Date(endsAt).toISOString() : null,
        description: description.trim(),
        image_url,
        status,
      };
      const { error } = listing
        ? await supabase.from("listings").update(row).eq("id", listing.id)
        : await supabase.from("listings").insert(row);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { toast.success("تم حفظ الإعلان"); invalidate(qc); onDone(); },
    onError: () => toast.error("تعذّر حفظ الإعلان"),
  });

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      <div className="space-y-2"><Label htmlFor="l-name">اسم الإعلان</Label><Input id="l-name" required value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="l-section">نوع الإعلان</Label>
          <select id="l-section" className={selectClass} value={section}
            onChange={(e) => {
              const v = e.target.value as SectionKey;
              setSection(v);
              if (v === "auction" && status === "available") setStatus("in_auction");
              if (v !== "auction" && status === "in_auction") setStatus("available");
            }}>
            {SECTIONS.map((s) => <option key={s.key} value={s.key}>{s.en} — {s.ar}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="l-status">حالة الإعلان</Label>
          <select id="l-status" className={selectClass} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            {STATUS_KEYS.map((k) => <option key={k} value={k}>{STATUS[k].en} — {STATUS[k].ar}</option>)}
          </select>
        </div>
      </div>
      {isAuction && (
        <div className="space-y-2">
          <Label htmlFor="l-kind">المعروض في المزاد</Label>
          <select id="l-kind" className={selectClass} value={itemKind} onChange={(e) => setItemKind(e.target.value as ItemKind)}>
            {(Object.keys(KIND) as ItemKind[]).map((k) => <option key={k} value={k}>{KIND[k]}</option>)}
          </select>
        </div>
      )}
      {showId && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="l-id">رقم الـ ID</Label><Input id="l-id" required dir="ltr" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="777" /></div>
          {section === "id" && (
            <div className="space-y-2">
              <Label htmlFor="l-tier">درجة التميّز</Label>
              <select id="l-tier" className={selectClass} value={tier} onChange={(e) => setTier(e.target.value as Tier)}>
                {(Object.keys(TIER) as Tier[]).map((k) => <option key={k} value={k}>{TIER[k]}</option>)}
              </select>
            </div>
          )}
        </div>
      )}
      {showLocation && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {showLand && <div className="space-y-2"><Label htmlFor="l-area">المساحة</Label><Input id="l-area" required value={area} onChange={(e) => setArea(e.target.value)} placeholder="500 م²" /></div>}
          <div className="space-y-2"><Label htmlFor="l-loc">الموقع</Label><Input id="l-loc" required={showLand} value={location} onChange={(e) => setLocation(e.target.value)} /></div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="l-price">{isAuction ? "سعر بداية المزاد" : "السعر"}</Label>
          <Input id="l-price" required type="number" min="0" step="any" dir="ltr" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        {isAuction && (
          <div className="space-y-2">
            <Label htmlFor="l-bid">أعلى سعر وصل إليه المزاد</Label>
            <Input id="l-bid" type="number" min="0" step="any" dir="ltr" value={highestBid} onChange={(e) => setHighestBid(e.target.value)} />
          </div>
        )}
      </div>
      {isAuction && (
        <div className="space-y-2">
          <Label htmlFor="l-ends">موعد انتهاء المزاد</Label>
          <Input id="l-ends" required type="datetime-local" dir="ltr" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
        </div>
      )}
      <div className="space-y-2"><Label htmlFor="l-desc">الوصف</Label><Textarea id="l-desc" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} /></div>
      <div className="space-y-2">
        <Label htmlFor="l-img">صورة الإعلان</Label>
        <Input id="l-img" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {preview && <img src={preview} alt="معاينة" className="mt-2 max-h-48 rounded-lg object-contain" />}
      </div>
      {listing && <p className="text-xs text-muted-foreground">تاريخ الإضافة: <DateText iso={listing.created_at} time /></p>}
      <Button type="submit" disabled={save.isPending} className="w-full bg-gold text-primary-foreground">{save.isPending ? "جارٍ الحفظ..." : "حفظ الإعلان"}</Button>
    </form>
  );
}
