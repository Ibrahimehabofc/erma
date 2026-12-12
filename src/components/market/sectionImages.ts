import ids from "@/assets/market-ids.jpg";
import lands from "@/assets/market-lands.jpg";
import auctions from "@/assets/market-auctions.jpg";
import properties from "@/assets/market-properties.jpg";
import type { SectionKey } from "@/lib/market";

export const sectionImages: Record<SectionKey, string> = { id: ids, land: lands, auction: auctions, property: properties };
