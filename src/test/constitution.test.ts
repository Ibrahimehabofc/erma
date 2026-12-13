import { describe, expect, it } from "vitest";
import { groupByChapter, nextArticleNumber, sortConstitution, type Article } from "@/lib/constitution";

const a = (number: number, chapter = "", kind: Article["kind"] = "article"): Article => ({
  id: `${kind}-${number}`, number, title: "", body: "x", chapter, kind,
});

describe("nextArticleNumber", () => {
  it("starts at 1 when the constitution is empty", () => {
    expect(nextArticleNumber([])).toBe(1);
  });
  it("continues after the highest article number", () => {
    expect(nextArticleNumber([a(1), a(117), a(3)])).toBe(118);
  });
  it("ignores the preamble and the closing", () => {
    expect(nextArticleNumber([a(500, "", "closing"), a(120), a(0, "", "preamble")])).toBe(121);
  });
});

describe("sortConstitution", () => {
  it("puts the preamble first, articles by number, and the closing last", () => {
    const sorted = sortConstitution([a(0, "", "closing"), a(2), a(0, "", "preamble"), a(1)]);
    expect(sorted.map((x) => x.id)).toEqual(["preamble-0", "article-1", "article-2", "closing-0"]);
  });
});

describe("groupByChapter", () => {
  it("groups consecutive articles under their chapter", () => {
    const groups = groupByChapter([a(0, "", "preamble"), a(1, "الباب الأول"), a(2, "الباب الأول"), a(3, "الباب الثاني")]);
    expect(groups.map((g) => [g.chapter, g.articles.length])).toEqual([["الباب الأول", 2], ["الباب الثاني", 1]]);
  });
});
