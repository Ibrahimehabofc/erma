import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Owner-only: removing an account needs the admin API, so the owner flag is verified here first.
export const deleteMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }): Promise<{ ok: boolean }> => {
    const { data: roles } = await context.supabase
      .from("user_roles").select("is_owner").eq("user_id", context.userId).eq("is_owner", true);
    if (!roles || roles.length === 0) throw new Error("FORBIDDEN");
    if (data.userId === context.userId) throw new Error("FORBIDDEN");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) { console.error("[deleteMember]", error.message); return { ok: false }; }
    return { ok: true };
  });
