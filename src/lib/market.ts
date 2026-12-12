import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type SectionKey = "id" | "land" | "auction" | "property";
export type ItemKind = "id" | "land" | "property";
export type Status = "available" | "sold" | "reserved" | "in_auction";
export type Tier = "normal" | "special" | "rare";
export type AuctionState = "live" | "ended" | "sold";

export type Listing = Omit<Tables<"listings">, "section" | "item_kind" | "status" | "tier"> & {
  section: SectionKey;
  item_kind: ItemKind | null;
  status: Status;
  tier: Tier;
};

export const CURRENCY = "دولار ERMA";

export const SECTIONS: { key: SectionKey; slug: string; en: string; ar: string; blurb: string }[] = [
  { key: "id", slug: "ids", en: "ID STORE", ar: "متجر الأرقام", blurb: "أرقام العضوية المتاحة للبيع، ومنها المميز والنادر." },
  { key: "land", slug: "lands", en: "LAND MARKET", ar: "سوق الأراضي", blurb: "أراضٍ للبيع مع المساحة والموقع والسعر." },
  { key: "auction", slug: "auctions", en: "AUCTIONS", ar: "المزادات", blurb: "أرقام وأراضٍ وممتلكات معروضة في المزاد." },
  { key: "property", slug: "properties", en: "PROPERTIES", ar: "الممتلكات", blurb: "ممتلكات متنوعة للبيع داخل الدولة." },
];

export function sectionBySlug(slug: string) {
  return SECTIONS.find((s) => s.slug === slug);
}
export function sectionByKey(key: SectionKey) {
  return SECTIONS.find((s) => s.key === key);
}

export const STATUS: Record<Status, { en: string; ar: string }> = {
  available: { en: "AVAILABLE", ar: "متاح" },
  sold: { en: "SOLD", ar: "تم البيع" },
  reserved: { en: "RESERVED", ar: "محجوز" },
  in_auction: { en: "IN AUCTION", ar: "في المزاد" },
};
export const STATUS_KEYS: Status[] = ["available", "sold", "reserved", "in_auction"];

export const TIER: Record<Tier, string> = { normal: "عادي", special: "مميز", rare: "نادر" };
export const KIND: Record<ItemKind, string> = { id: "رقم ID", land: "أرض", property: "ممتلكات" };
export const AUCTION_STATE: Record<AuctionState, { en: string; ar: string }> = {
  live: { en: "LIVE", ar: "جارٍ الآن" },
  ended: { en: "ENDED", ar: "انتهى" },
  sold: { en: "SOLD", ar: "تم البيع" },
};

export const listingsQuery = (section?: SectionKey) =>
  queryOptions({
    queryKey: ["listings", section ?? "all"],
    queryFn: async (): Promise<Listing[]> => {
      let q = supabase.from("listings").select("*").order("created_at", { ascending: false });
      if (section) q = q.eq("section", section);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return data as Listing[];
    },
  });

export function formatPrice(n: number): string {
  return `${new Intl.NumberFormat("en-US").format(n)} ${CURRENCY}`;
}

// An auction is over once it is sold or its end time has passed.
export function auctionState(l: Pick<Listing, "status" | "ends_at">, now: Date): AuctionState {
  if (l.status === "sold") return "sold";
  if (l.ends_at && new Date(l.ends_at).getTime() <= now.getTime()) return "ended";
  return "live";
}

export function filterListings(list: Listing[], q: string): Listing[] {
  const term = q.trim().toLowerCase();
  if (!term) return list;
  return list.filter((l) =>
    [l.name, l.id_number, l.location, l.description].some((v) => v?.toLowerCase().includes(term)),
  );
}
