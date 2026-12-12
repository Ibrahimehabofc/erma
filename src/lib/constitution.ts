import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Article = { id: string; number: number; title: string; body: string };

export const constitutionQuery = queryOptions({
  queryKey: ["constitution"],
  queryFn: async (): Promise<Article[]> => {
    const { data, error } = await supabase
      .from("constitution_articles")
      .select("id, number, title, body")
      .order("number", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data;
  },
});

/** Number suggested for the next article: one after the highest existing number. */
export function nextArticleNumber(list: Article[]): number {
  return list.reduce((max, a) => Math.max(max, a.number), 0) + 1;
}
