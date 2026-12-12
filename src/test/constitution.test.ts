import { describe, expect, it } from "vitest";
import { nextArticleNumber } from "@/lib/constitution";

describe("nextArticleNumber", () => {
  it("starts at 1 when the constitution is empty", () => {
    expect(nextArticleNumber([])).toBe(1);
  });
  it("continues after the highest article number", () => {
    const a = (number: number) => ({ id: String(number), number, title: "", body: "x" });
    expect(nextArticleNumber([a(1), a(117), a(3)])).toBe(118);
  });
});
