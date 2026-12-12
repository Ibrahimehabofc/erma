import { describe, expect, it } from "vitest";
import { auctionState, filterListings, formatPrice, type Listing } from "@/lib/market";

const base: Listing = {
  id: "1", section: "id", item_kind: null, name: "رقم ذهبي", id_number: "777", tier: "rare", area: null, location: null,
  price: 5000, highest_bid: null, ends_at: null, description: "", image_url: null, status: "available",
  created_by: null, created_at: "2026-12-01T00:00:00Z",
};

describe("market rules", () => {
  it("finds a listing by its ID number", () => {
    const other = { ...base, id: "2", name: "رقم آخر", id_number: "123" };
    expect(filterListings([base, other], "777")).toEqual([base]);
  });

  it("marks an auction live before its end time and ended after it", () => {
    const a = { status: "in_auction" as const, ends_at: "2026-12-20T12:00:00Z" };
    expect(auctionState(a, new Date("2026-12-20T11:59:00Z"))).toBe("live");
    expect(auctionState(a, new Date("2026-12-20T12:00:00Z"))).toBe("ended");
  });

  it("marks a sold auction as sold even before its end time", () => {
    expect(auctionState({ status: "sold", ends_at: "2026-12-20T12:00:00Z" }, new Date("2026-12-01T00:00:00Z"))).toBe("sold");
  });

  it("shows prices in ERMA dollars", () => {
    expect(formatPrice(5000)).toBe("5,000 دولار ERMA");
  });
});
