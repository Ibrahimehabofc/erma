import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Profile = Tables<"profiles">;
export type Level = Tables<"levels">;
export type Gift = Tables<"gifts">;
export type StoreItem = Tables<"store_items">;
export type GiftSend = Tables<"gift_sends">;
export type Message = Tables<"messages">;

export const COIN = "عملة ذهبية";
export const COINS_PER_CHARISMA = 5;
export const COMBOS = [1, 2, 3, 5, 10, 20, 50, 100, 500, 1000] as const;
export const MAX_COMBO = 100000;

/** The generated RPC types mark nullable SQL arguments as plain strings. */
export const SQL_NULL = null as unknown as string;

export const GIFT_CATEGORIES: { key: string; label: string }[] = [
  { key: "flowers", label: "ورود" },
  { key: "misc", label: "هدايا لطيفة" },
  { key: "cars", label: "سيارات فاخرة" },
  { key: "palaces", label: "قصور" },
  { key: "diamonds", label: "ألماس" },
  { key: "crowns", label: "تيجان" },
  { key: "planes", label: "طائرات" },
  { key: "ships", label: "سفن" },
  { key: "legendary", label: "أسطورية ونادرة" },
  { key: "seasonal", label: "موسمية ومحدودة" },
];

export const ITEM_KINDS: { key: StoreItem["kind"]; label: string }[] = [
  { key: "frame", label: "الإطارات" },
  { key: "avatar", label: "صور الحسابات" },
  { key: "decoration", label: "الزخارف" },
  { key: "title", label: "الألقاب" },
  { key: "rare", label: "العناصر النادرة" },
  { key: "premium", label: "العناصر المميزة" },
];
export const EQUIPPABLE = ["frame", "avatar", "decoration", "title"];
export const FRAME_STYLES = ["gold", "purple", "emerald", "ruby", "ice", "fire", "rainbow", "streak"];

export const TX_KINDS: Record<string, string> = {
  initial: "رصيد ابتدائي",
  gift_sent: "إرسال هدية",
  gift_received: "استلام هدية",
  purchase: "شراء من المتجر",
  daily_reward: "مكافأة يومية",
  admin_add: "إضافة من الإدارة",
  admin_deduct: "خصم من الإدارة",
  admin_charisma: "تعديل كاريزما",
};

export function formatCoins(n: number): string {
  return Math.trunc(n).toLocaleString("en-US");
}

/** Combo: price × count, as one send. */
export function comboTotal(price: number, quantity: number): number {
  return price * quantity;
}

/** Every 5 gold coins of a gift's value give the recipient 1 charisma. */
export function charismaFor(total: number): number {
  return Math.floor(total / COINS_PER_CHARISMA);
}

export function parseCombo(raw: string): number | null {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > MAX_COMBO) return null;
  return n;
}

export type LevelProgress = { level: number; next: Level | null; remaining: number; percent: number };

/** Level reached by real charisma, and how far the next one is. Level 21 is the top. */
export function levelProgress(levels: Level[], charisma: number, currentLevel = 1): LevelProgress {
  const sorted = [...levels].sort((a, b) => a.level - b.level);
  let level = 1;
  for (const l of sorted) if (l.charisma_required <= charisma) level = Math.max(level, l.level);
  level = Math.max(level, currentLevel); // a level is never lost
  const cur = sorted.find((l) => l.level === level);
  const next = sorted.find((l) => l.level === level + 1) ?? null;
  if (!next) return { level, next: null, remaining: 0, percent: 100 };
  const from = cur?.charisma_required ?? 0;
  const span = Math.max(1, next.charisma_required - from);
  const percent = Math.min(100, Math.max(0, ((charisma - from) / span) * 100));
  return { level, next, remaining: Math.max(0, next.charisma_required - charisma), percent };
}

/** Level thresholds start at 0 and each level needs more charisma than the one before. */
export function thresholdsValid(values: number[]): boolean {
  return values.length > 0 && values[0] === 0 && values.every((v, i) => Number.isInteger(v) && v >= 0 && (i === 0 || v > (values[i - 1] ?? 0)));
}

export function isOnline(lastSeen: string | null, now: Date): boolean {
  return lastSeen !== null && now.getTime() - new Date(lastSeen).getTime() < 2 * 60 * 1000;
}

export function isBanned(p: Pick<Profile, "banned_permanent" | "banned_until">, now: Date): boolean {
  return p.banned_permanent || (p.banned_until !== null && new Date(p.banned_until) > now);
}

const ERRORS: Record<string, string> = {
  INSUFFICIENT: "رصيدك غير كافٍ",
  BANNED: "حسابك محظور",
  MUTED: "أنت مكتوم حالياً ولا يمكنك إرسال رسائل",
  BLOCKED: "لا يمكنك مراسلة هذا العضو",
  YOU_BLOCKED: "أنت حظرت هذا العضو. ألغِ الحظر أولاً",
  ALREADY_CLAIMED: "استلمت مكافأة اليوم بالفعل",
  ALREADY_OWNED: "هذا العنصر في حقيبتك بالفعل",
  SOLD_OUT: "نفدت الكمية",
  BAD_USERNAME: "اسم المستخدم يجب أن يكون من 3 إلى 24 حرفاً",
  USERNAME_TAKEN: "اسم المستخدم مستخدم مسبقاً",
  BAD_QUANTITY: "عدد غير صحيح",
  BAD_AMOUNT: "قيمة غير صحيحة",
  RECIPIENT_NOT_FOUND: "العضو غير موجود",
  GIFT_NOT_FOUND: "الهدية غير متاحة",
  ITEM_NOT_FOUND: "العنصر غير متاح",
  FORBIDDEN: "ليست لديك صلاحية",
  NOT_SIGNED_IN: "سجّل الدخول أولاً",
  BAD_MESSAGE: "الرسالة فارغة أو طويلة جداً",
  NOT_IMAGE: "الملف ليس صورة",
  TOO_BIG: "حجم الصورة أكبر من 5 ميجابايت",
  BAD_LEVELS: "حدود الكاريزما يجب أن تبدأ من 0 وتزيد مع كل مستوى",
};

export function errorText(e: unknown): string {
  const msg = e instanceof Error ? e.message : "";
  for (const [code, text] of Object.entries(ERRORS)) if (msg.includes(code)) return text;
  return "تعذّر تنفيذ العملية، حاول مرة أخرى";
}

export const levelsQuery = queryOptions({
  queryKey: ["levels"],
  queryFn: async (): Promise<Level[]> => {
    const { data, error } = await supabase.from("levels").select("*").order("level");
    if (error) throw new Error(error.message);
    return data;
  },
  staleTime: 60_000,
});

export const giftsQuery = queryOptions({
  queryKey: ["gifts"],
  queryFn: async (): Promise<Gift[]> => {
    const { data, error } = await supabase.from("gifts").select("*").order("sort").order("id");
    if (error) throw new Error(error.message);
    return data;
  },
});

export const storeItemsQuery = queryOptions({
  queryKey: ["store-items"],
  queryFn: async (): Promise<StoreItem[]> => {
    const { data, error } = await supabase.from("store_items").select("*").order("sort").order("id");
    if (error) throw new Error(error.message);
    return data;
  },
  staleTime: 30_000,
});

export const profileQuery = (id: string) =>
  queryOptions({
    queryKey: ["profile", id],
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
  });

export const membersQuery = (term: string) =>
  queryOptions({
    queryKey: ["members", term],
    queryFn: async (): Promise<Profile[]> => {
      const clean = term.replace(/[%_,()\\]/g, "").trim();
      let q = supabase.from("profiles").select("*").order("charisma", { ascending: false }).order("id").limit(30);
      if (clean) q = q.ilike("username", `%${clean}%`);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return data;
    },
  });

// Private bucket (the workspace blocks public buckets): members write only inside their own folder.
export async function uploadMemberImage(userId: string, file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("NOT_IMAGE");
  if (file.size > 5 * 1024 * 1024) throw new Error("TOO_BIG");
  const ext = (file.name.split(".").pop() ?? "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "jpg";
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const up = await supabase.storage.from("member-uploads").upload(path, file, { contentType: file.type });
  if (up.error) throw new Error(up.error.message);
  const signed = await supabase.storage.from("member-uploads").createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
  if (signed.error) throw new Error(signed.error.message);
  return signed.data.signedUrl;
}

/** Throws the database's coded error (INSUFFICIENT, BANNED...) so errorText can translate it. */
export async function unwrap<T>(p: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data;
}

/** Daily rewards roll over at midnight Cairo time, the same clock the database uses. */
export function secondsToNextReward(now: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
    .format(now).split(":").map(Number);
  const passed = ((parts[0] ?? 0) % 24) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
  return 86400 - passed;
}

export function formatCountdown(seconds: number): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(seconds / 3600))}:${p(Math.floor((seconds % 3600) / 60))}:${p(seconds % 60)}`;
}

export const conversationsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["conversations", userId],
    queryFn: async () => (await unwrap(supabase.rpc("my_conversations"))) ?? [],
  });

export const inventoryQuery = (userId: string) =>
  queryOptions({
    queryKey: ["inventory", userId],
    queryFn: async (): Promise<string[]> => {
      const rows = await unwrap(supabase.from("inventory").select("item_id").eq("user_id", userId));
      return (rows ?? []).map((r) => r.item_id);
    },
  });

export const profilesByIdQuery = (ids: string[]) =>
  queryOptions({
    queryKey: ["profiles-by-id", [...ids].sort().join(",")],
    queryFn: async (): Promise<Profile[]> => (ids.length === 0 ? [] : ((await unwrap(supabase.from("profiles").select("*").in("id", ids))) ?? [])),
  });
