import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { GatewayError } from "@lovable.dev/ai-gateway";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { suggestProfessionText } from "./profession.server";

const Input = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().max(4000),
  artworkId: z.string().uuid().optional(),
});

type Result = { suggestion: string; error: null } | { suggestion: null; error: "credits" | "busy" | "failed" };

// Admin-only: the AI call bills the workspace, so visitors must not be able to trigger it.
export const suggestProfession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data, context }): Promise<Result> => {
    const { data: roles } = await context.supabase
      .from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin");
    if (!roles || roles.length === 0) throw new Error("Forbidden");

    let imageUrl: string | null = null;
    if (data.artworkId) {
      const { data: row } = await context.supabase
        .from("artworks").select("image_url").eq("id", data.artworkId).maybeSingle();
      imageUrl = row?.image_url ?? null;
    }
    try {
      const suggestion = await suggestProfessionText({ name: data.name, description: data.description, imageUrl });
      if (!suggestion) return { suggestion: null, error: "failed" };
      return { suggestion, error: null };
    } catch (e) {
      if (!(e instanceof GatewayError)) throw e;
      console.error("[suggestProfession]", e.code, e.httpStatus, e.ids);
      if (e.httpStatus === 402) return { suggestion: null, error: "credits" };
      if (e.httpStatus === 429) return { suggestion: null, error: "busy" };
      return { suggestion: null, error: "failed" };
    }
  });
