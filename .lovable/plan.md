# Cleaner layout, notes, stackable badges, consistent filters

## What you'll see
- Wide screens: both tabs show one table with columns for gift, who it's for, badges and notes. Gift ideas also show "Sent to" and who's buying.
- Phones: stacked rows showing gift name, who it's for and badges. Tapping a row opens its details (price, link, storage spot, notes, sent to, edit, delete, buy).
- Calmer layout: fewer borders, more even spacing, clearer headings. Linen, Oat and Forest stay; no shadows or gradients.
- New optional "Notes / details" field (for example color or size) in the add/edit form, the table and the details.
- Gifts we're buying: "Bought" and "Wrapped" are separate on/off switches with text badges. "Wrapped" can only be turned on when "Bought" is on, and turning "Bought" off turns "Wrapped" off too.
- Filters on both tabs are matching dropdowns:
  - Gifts we're buying: Status (All, Not bought, Bought, Wrapped; "Bought" includes wrapped items) and Recipient.
  - Gift ideas for us: For and Sent to, fixed so they work and look the same as the others.
- Nothing is removed: search, view as, buying from ideas, hiding surprises and the sample data all stay.

## Build steps
1. Notes field and the Bought/Wrapped rule, with saved gifts carried over (old "bought" → Bought; old "wrapped" → Bought + Wrapped).
2. Shared filter dropdowns for both tabs; first check in the preview what's wrong with the current idea filters.
3. Table on wide screens and tap-to-open rows on phones, for both tabs.
4. Spacing and border cleanup, then check on phone and desktop sizes.

## Technical details
- `Gift` gets `notes?: string`, `bought: boolean`, `wrapped: boolean` instead of `status`. Load-time migration in use-gift-store maps old `status`.
- Pure helpers in src/lib/gifts.ts: `setBought(g, on)` (off clears wrapped), `setWrapped(g, on)` (ignored unless bought), `matchesStatus(g, "all"|"not-bought"|"bought"|"wrapped")`. Unit tests for each rule plus the migration.
- `matchesSearch` includes notes. All lists still start from `visibleGifts()`.
- One shared filter-select component; table with semantic markup at `sm` and up, disclosure rows (button with aria-expanded) below.
