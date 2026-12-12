import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/market";
import { DateText } from "./ListingCard";

const ACTION: Record<string, { label: string; cls: string }> = {
  created: { label: "إضافة إعلان", cls: "border-primary/50 text-primary" },
  updated: { label: "تعديل إعلان", cls: "border-border text-foreground" },
  deleted: { label: "حذف إعلان", cls: "border-destructive/60 text-destructive" },
  price_changed: { label: "تغيير سعر", cls: "border-transparent bg-accent text-accent-foreground" },
};

export function ActivityLog() {
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["activity-log"],
    queryFn: async () => {
      const { data, error } = await supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(300);
      if (error) throw new Error(error.message);
      return data;
    },
  });

  if (isLoading) return <p className="text-muted-foreground">جارٍ التحميل...</p>;
  if (isError) return <p className="text-destructive">تعذّر تحميل السجل.</p>;
  if (data.length === 0) return <p className="py-10 text-center text-muted-foreground">لا توجد عمليات مسجّلة بعد.</p>;

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">يُسجَّل هنا تلقائياً كل إضافة أو تعديل أو حذف أو تغيير سعر في المتجر، ولا يمكن تعديل السجل.</p>
      {data.map((r) => {
        const a = ACTION[r.action] ?? { label: r.action, cls: "border-border" };
        return (
          <div key={r.id} className="rounded-xl border border-border bg-card p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <p className="truncate font-bold">{r.listing_name}</p>
              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs ${a.cls}`}>{a.label}</span>
            </div>
            {r.action === "price_changed" && r.old_price != null && r.new_price != null ? (
              <p className="mt-2 text-sm">{r.details}: <span className="text-muted-foreground line-through">{formatPrice(r.old_price)}</span> ← <span className="font-bold text-primary">{formatPrice(r.new_price)}</span></p>
            ) : r.action === "price_changed" ? (
              <p className="mt-2 text-sm">{r.details}: {r.new_price != null ? formatPrice(r.new_price) : "أُزيل"}</p>
            ) : r.details ? (
              <p className="mt-2 text-sm text-muted-foreground">ما تم تعديله: {r.details}</p>
            ) : null}
            <p className="mt-2 truncate text-xs text-muted-foreground">
              بواسطة: <span dir="ltr">{r.actor_email ?? "غير معروف"}</span> · <DateText iso={r.created_at} time />
            </p>
          </div>
        );
      })}
    </div>
  );
}
