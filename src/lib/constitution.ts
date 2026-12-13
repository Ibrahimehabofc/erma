import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ArticleKind = "article" | "preamble" | "closing";
export type Article = { id: string; number: number; title: string; body: string; chapter: string; kind: ArticleKind };

export const KIND_LABELS: Record<ArticleKind, string> = { article: "مادة", preamble: "الديباجة", closing: "ختام الدستور" };
const KIND_ORDER: Record<ArticleKind, number> = { preamble: 0, article: 1, closing: 2 };

export const constitutionQuery = queryOptions({
  queryKey: ["constitution"],
  queryFn: async (): Promise<Article[]> => {
    const { data, error } = await supabase
      .from("constitution_articles")
      .select("id, number, title, body, chapter, kind")
      .order("number", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return sortConstitution(
      data.map((r) => ({ ...r, kind: r.kind === "preamble" || r.kind === "closing" ? r.kind : "article" })),
    );
  },
});

/** Reading order: the preamble first, then the articles by number, then the closing. */
export function sortConstitution(list: Article[]): Article[] {
  return [...list].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.number - b.number);
}

/** Splits the articles, in order, into runs that share the same chapter. */
export function groupByChapter(list: Article[]): { chapter: string; articles: Article[] }[] {
  const groups: { chapter: string; articles: Article[] }[] = [];
  for (const a of list) {
    if (a.kind !== "article") continue;
    const last = groups[groups.length - 1];
    if (last && last.chapter === a.chapter) last.articles.push(a);
    else groups.push({ chapter: a.chapter, articles: [a] });
  }
  return groups;
}

/** Heading shown for an entry: "المادة 5 · عنوان" for articles, the section name otherwise. */
export function articleLabel(a: Article): string {
  if (a.kind !== "article") return a.title || KIND_LABELS[a.kind];
  return `المادة ${a.number}${a.title ? ` · ${a.title}` : ""}`;
}

/** Number suggested for the next article: one after the highest existing article number. */
export function nextArticleNumber(list: Article[]): number {
  return list.reduce((max, a) => (a.kind === "article" ? Math.max(max, a.number) : max), 0) + 1;
}
