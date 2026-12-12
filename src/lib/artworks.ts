import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Artwork = {
  id: string;
  code: string;
  profession: string;
  name: string;
  description: string;
  image_url: string | null;
  created_at: string;
};

export const artworksQuery = queryOptions({
  queryKey: ["artworks"],
  queryFn: async (): Promise<Artwork[]> => {
    const { data, error } = await supabase
      .from("artworks")
      .select("id, code, profession, name, description, image_url, created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  },
});

export function filterArtworks(list: Artwork[], q: string): Artwork[] {
  const term = q.trim().toLowerCase();
  if (!term) return list;
  return list.filter(
    (a) => a.name.toLowerCase().includes(term) || a.code.toLowerCase().includes(term),
  );
}

// Bucket is private (workspace blocks public buckets), so we store a long-lived signed URL.
export async function uploadArtworkImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const up = await supabase.storage.from("artworks").upload(path, file, { contentType: file.type });
  if (up.error) throw new Error(up.error.message);
  const signed = await supabase.storage
    .from("artworks")
    .createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
  if (signed.error) throw new Error(signed.error.message);
  return signed.data.signedUrl;
}
