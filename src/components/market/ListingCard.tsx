import { useState, useSyncExternalStore } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AUCTION_STATE, KIND, STATUS, TIER, auctionState, formatPrice, type Listing, type Status } from "@/lib/market";

const noop = () => () => {};
// Dates depend on the visitor's time zone, so they render only in the browser.
function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function DateText({ iso, time = false }: { iso: string; time?: boolean }) {
  const client = useIsClient();
  if (!client) return <span>…</span>;
  const d = new Date(iso);
  return (
    <span dir="ltr">
      {d.toLocaleDateString("en-GB")}
      {time ? ` ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : ""}
    </span>
  );
}

const statusClass: Record<Status, string> = {
  available: "border-primary/50 text-primary",
  sold: "border-destructive/60 text-destructive",
  reserved: "border-border text-muted-foreground",
  in_auction: "border-transparent bg-accent text-accent-foreground",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs", statusClass[status])}>
      <span dir="ltr" className="tracking-wider">{STATUS[status].en}</span>
      <span>· {STATUS[status].ar}</span>
    </span>
  );
}

function AuctionBadge({ listing }: { listing: Listing }) {
  const client = useIsClient();
  const state = auctionState(listing, client ? new Date() : new Date(0));
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs",
      state === "live" ? "border-primary/50 text-primary" : "border-destructive/60 text-destructive")}>
      <span dir="ltr" className="tracking-wider">{AUCTION_STATE[state].en}</span>
      <span>· {AUCTION_STATE[state].ar}</span>
    </span>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-3 border-b border-border py-2 text-sm last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-left font-medium">{children}</dd>
    </div>
  );
}

export function ListingCard({ listing: l, eager = false }: { listing: Listing; eager?: boolean }) {
  const [open, setOpen] = useState(false);
  const isAuction = l.section === "auction";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:shadow-gold">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {l.image_url ? (
          <img src={l.image_url} alt={l.name} loading={eager ? "eager" : "lazy"}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">بدون صورة</div>
        )}
        {l.section === "id" && l.tier !== "normal" && (
          <span className={cn("absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold",
            l.tier === "rare" ? "bg-gold text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
            {l.tier === "rare" ? "★ رقم نادر" : "رقم مميز"}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <h2 className="truncate font-display text-2xl font-bold">{l.name}</h2>
          {l.id_number && (
            <span className="shrink-0 rounded-full border border-primary/40 px-3 py-0.5 text-xs text-primary" dir="ltr">ID: {l.id_number}</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={l.status} />
          {isAuction && <AuctionBadge listing={l} />}
          {isAuction && l.item_kind && <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">{KIND[l.item_kind]}</span>}
        </div>
        {(l.area || l.location) && (
          <p className="truncate text-sm text-muted-foreground">
            {[l.area && `المساحة: ${l.area}`, l.location && `الموقع: ${l.location}`].filter(Boolean).join(" · ")}
          </p>
        )}
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{l.description}</p>
        <div className="mt-auto space-y-1 pt-2">
          <p className="text-xs text-muted-foreground">{isAuction ? "سعر بداية المزاد" : "السعر"}</p>
          <p className="font-display text-2xl font-bold text-gold">{formatPrice(l.price)}</p>
          {isAuction && (
            <>
              <p className="text-sm">أعلى سعر: <span className="font-bold text-primary">{l.highest_bid != null ? formatPrice(l.highest_bid) : "لا توجد مزايدات بعد"}</span></p>
              {l.ends_at && <p className="text-sm text-muted-foreground">ينتهي: <DateText iso={l.ends_at} time /></p>}
            </>
          )}
        </div>
        <Button variant="outline" className="w-full border-primary/40 text-primary" onClick={() => setOpen(true)}>عرض التفاصيل</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{l.name}</DialogTitle>
            <DialogDescription className="sr-only">تفاصيل الإعلان</DialogDescription>
          </DialogHeader>
          {l.image_url && <img src={l.image_url} alt={l.name} className="max-h-72 w-full rounded-xl object-cover" />}
          {l.description && <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{l.description}</p>}
          <dl>
            {l.id_number && <Row label="رقم الـ ID"><span dir="ltr">ID: {l.id_number}</span></Row>}
            {l.section === "id" && <Row label="درجة التميّز">{TIER[l.tier]}</Row>}
            {isAuction && l.item_kind && <Row label="نوع المعروض">{KIND[l.item_kind]}</Row>}
            {l.area && <Row label="المساحة">{l.area}</Row>}
            {l.location && <Row label="الموقع">{l.location}</Row>}
            <Row label={isAuction ? "سعر بداية المزاد" : "السعر"}>{formatPrice(l.price)}</Row>
            {isAuction && <Row label="أعلى سعر">{l.highest_bid != null ? formatPrice(l.highest_bid) : "لا توجد مزايدات بعد"}</Row>}
            {isAuction && l.ends_at && <Row label="موعد انتهاء المزاد"><DateText iso={l.ends_at} time /></Row>}
            {isAuction && <Row label="حالة المزاد"><AuctionBadge listing={l} /></Row>}
            <Row label="حالة الإعلان"><StatusBadge status={l.status} /></Row>
            <Row label="تاريخ الإضافة"><DateText iso={l.created_at} /></Row>
          </dl>
        </DialogContent>
      </Dialog>
    </article>
  );
}
