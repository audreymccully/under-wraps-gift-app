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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Custom purchase labels are normalized by the pure gift helpers and filtered separately from status, using only visible purchases, so packing filters cannot expose surprises.
- Data lives only in browser localStorage via src/hooks/use-gift-store.ts; no backend in version one (portfolio demo with made-up data).
- Every list, search, filter and count reads from `visibleGifts()` in src/lib/gifts.ts, so gifts for the viewing partner can never leak into what they see.
- Buying from a wishlist creates a separate "purchase" copy with `sourceIdeaId`; never mutate the idea, so edits/deletes can't erase or reveal purchases.
- Holiday Pop styling uses semantic tokens in src/styles.css: Snow canvas, Mistletoe surfaces, Frosted Sage rules, Forest (`primary`) actions, links and active states, Evergreen text, Cranberry (`brand`/`destructive`) only on the wordmark and small accents such as delete, Outfit typography and Fraunces Bold only on the tagline; Ribbon Gold stays decorative and Sugar Plum is a feature accent.
- Shared actions and labels use pill corners, cards use gentle corners, and tab underlines stay flat; keep typography and styling separate from gift data so restyles preserve saved gifts.
- Use the shared Button for tracker actions, including composed popover triggers; its minimum 44px targets and touch manipulation keep phone interactions consistent.
- Wishlist claim actions use BookmarkCheck icon buttons beside edit/delete, with accessible labels and a pressed state, to separate actions from Suggest to data.
- Purchase status uses Bought/Wrapped plus independent optional Shipped/Delivered booleans, changed through pure setters in src/lib/gifts.ts; only Wrapped requires Bought. `migrateGift` defaults missing delivery milestones to false to preserve older saved gifts.
- GiftTable uses the buying-only column flag to show Stored instead of Notes; buying forms/details hide Notes but retain saved notes, so presentation changes do not erase data.
- Bought/Wrapped are edited as checkbox rows (`CheckRow` in src/routes/index.tsx), never toggle buttons: the whole 44px row is the tap target and Wrapped stays disabled until Bought is on.
- Both tabs render through one `GiftTable` (table at `sm`+, tap-to-expand rows on phones) and share `FilterField` dropdowns, so layouts and filters stay consistent.
- On phones, search and the filter controls collapse into one search row plus a `Filters` button that opens an inline drawer; wide screens keep the full filter grid. Both render the same `filterControls` node so the two layouts can never drift apart.
- Each wishlist idea names one suggested person in `suggestTo`, shown as the bare name (no "Suggest to" prefix) on the row; `GiftTable` renders one total row built from the rows it was given, so the number can only reflect gifts the viewer may see.
- Icons are lucide line icons at strokeWidth 1.5 in Forest/Evergreen (Ribbon Gold only on decorative icons); empty lists use `EmptyState` in src/routes/index.tsx so every tab shows one icon and one short line.
- Shared list text comes only from `buildShareText` in src/lib/gifts.ts (name, link, recipient heading, optional notes) so price, storage, status and buyer can never leak; "sent" state is per person in `keepsake-sent-lists-v1` with a fingerprint for "Changed since sent".
- Budget numbers come only from the pure budget helpers in src/lib/gifts.ts fed with visible purchases; budgets for a partner are stored per viewer (`private[viewer]`) and all others in `shared`, so one partner can never read the other's spending or budget for them.
