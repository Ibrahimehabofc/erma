<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Artwork images live in a private storage bucket (workspace blocks public buckets); store a long-lived signed URL in artworks.image_url.
- Admin role comes from public.user_roles; a DB trigger makes the first signed-up user admin.
- Admin management goes through the owner-only DB functions list_accounts/set_admin (user_roles.is_owner marks the single owner); no direct client writes to user_roles, so RLS stays closed.
- All market listings live in one public.listings table with a section column (id/land/auction/property); one table keeps the admin form, search and log uniform.
- public.activity_log is written only by the DB trigger on listings (no client insert grants), so the log cannot be forged or skipped.
- Listing images reuse the private artworks bucket and uploadArtworkImage; the market currency label is the CURRENCY constant in src/lib/market.ts.
- The constitution lives in public.constitution_articles (public read, owner-only writes via RLS on user_roles.is_owner); /government renders it and the owner-only admin tab edits it, so no code change is needed to add articles. Chapters are the free-text chapter column (consecutive articles sharing it render as one group) and kind marks the preamble/closing rows, so the whole document stays editable without a second table.
- AI calls go through @lovable.dev/ai-gateway in *.server.ts helpers behind admin-checked server functions (see src/lib/profession.functions.ts); the gateway bills the workspace, so never expose one to visitors.
