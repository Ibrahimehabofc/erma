import { describe, expect, it } from "vitest";
import { charismaFor, comboTotal, levelProgress, parseCombo, thresholdsValid, type Level } from "@/lib/social";

const levels: Level[] = [
  { level: 1, name: "نجمة 1", icon: "⭐", charisma_required: 0 },
  { level: 2, name: "نجمة 2", icon: "⭐", charisma_required: 100 },
  { level: 3, name: "نجمة 3", icon: "⭐", charisma_required: 300 },
];

describe("gift combo", () => {
  it("a 100-coin gift at combo ×10 costs 1000 coins", () => {
    expect(comboTotal(100, 10)).toBe(1000);
  });
  it("accepts any typed whole number and rejects bad ones", () => {
    expect(parseCombo("37")).toBe(37);
    expect(parseCombo("0")).toBeNull();
    expect(parseCombo("2.5")).toBeNull();
    expect(parseCombo("abc")).toBeNull();
  });
});

describe("charisma", () => {
  it("every 5 gold coins give 1 charisma", () => {
    expect(charismaFor(1000)).toBe(200);
    expect(charismaFor(4)).toBe(0);
  });
});

describe("levels", () => {
  it("everyone starts at level 1", () => {
    expect(levelProgress(levels, 0).level).toBe(1);
  });
  it("promotes automatically and reports the charisma left", () => {
    const p = levelProgress(levels, 150);
    expect(p.level).toBe(2);
    expect(p.remaining).toBe(150);
    expect(p.percent).toBe(25);
  });
  it("never lowers a level and stops at the top", () => {
    expect(levelProgress(levels, 0, 3).level).toBe(3);
    expect(levelProgress(levels, 999999).next).toBeNull();
  });
});

describe("level thresholds", () => {
  it("must start at 0 and rise with every level", () => {
    expect(thresholdsValid([0, 100, 300])).toBe(true);
    expect(thresholdsValid([0, 300, 100])).toBe(false);
    expect(thresholdsValid([0, 100, 100])).toBe(false);
    expect(thresholdsValid([50, 100])).toBe(false);
  });
});
