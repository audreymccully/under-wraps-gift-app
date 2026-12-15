# Budget tab

## What you'll get

A third tab, "Budget", next to "Gift ideas for us" and "Gifts we're buying". The other two tabs, the style, the fonts and your saved gifts stay exactly as they are.

**At the top:** "Your total spent" and "Your total planned", added up across everyone you can see.

**Below:** one row per person you buy for (a table on wide screens, stacked cards on phones, matching the other tabs). Each row shows:

- The person's name
- Spent: the prices of their gifts marked Bought
- Planned: the prices of their gifts not bought yet
- Budget: the amount, with a small edit button, or a "Set budget" button if there is none
- With a budget: the remaining amount and a progress bar. Forest green shows Spent, a paler green shows Planned. If Spent goes past the budget, the bar is full and a calm note reads, for example, "$12.00 over" in the normal dark green text, with no red.
- Without a budget: Spent and Planned only, plus a small "No budget set" and no bar.

Setting a budget opens a small box with one amount field, "Save", "Never mind" and "Clear budget".

All amounts show as dollars with two decimals, such as $45.00.

## Who appears in the list

- The other partner (Riley when viewing as Alex, Alex when viewing as Riley)
- Sam and Mia, even before they have any gifts
- Anyone else who has a gift in "Gifts we're buying", such as Grandma June and Uncle Theo
- Anyone who still has a saved budget

You never see a row for yourself.

## Privacy

- Only gifts from "Gifts we're buying" count. Gift ideas never count.
- Gifts for the kids and for other people are combined household numbers, the same for both partners.
- Gifts for you are left out of everything on this tab: rows, Spent, Planned, the two totals and the bar. Viewing as Alex, nothing Riley is buying for Alex appears anywhere, and the same the other way round.
- The budget you set for your partner is saved separately for you, so your partner never sees it. Budgets for the kids and other people are shared.
- The existing note that "View as" is a demonstration and not real security still applies.

## Small choices I made

- A gift with no price counts as $0.00.
- Remaining is the budget minus Spent. Planned does not reduce it; it only shows as the paler part of the bar.
- With the current sample data, viewing as Alex shows Riley $120.00 spent, Sam $55.00 spent, Grandma June $30.00 spent, and Uncle Theo and Mia at $0.00. No sample budgets are pre-filled, so every row starts with "Set budget".

## Build steps

1. Add the money rules: who appears, Spent, Planned, remaining, over, and the two totals, all starting from the gifts the viewer is allowed to see. Add tests for each rule, including that a partner's gifts for the viewer never reach any number.
2. Save budgets in the browser, with the partner's budget kept separate for each viewer.
3. Add the "Budget" tab, the two totals at the top, and the rows with Spent and Planned.
4. Add "Set budget", change and clear, then the progress bar, remaining amount and the gentle "over" note.
5. Check on desktop and phone as both Alex and Riley, and confirm the other two tabs are unchanged.

I'll explain each step in plain English as it lands.

## Technical details

- `src/lib/gifts.ts`: new pure helpers `budgetPeople(seen, viewer, budgets)`, `budgetRow(seen, person, budget)` returning `{ spent, planned, budget, remaining, over }`, `budgetTotals(seen)`, and `formatMoney(n)` (two decimals). All take the output of `visibleGifts()` filtered to `kind === "purchase"`, never the raw store.
- Budgets type: `{ shared: Record<string, number>; private: Record<Partner, Record<string, number>> }`. A partner's name always reads and writes under `private[viewer]`; every other name under `shared`. A pure `getBudget` / `setBudget` / `clearBudget` trio enforces this.
- `src/hooks/use-gift-store.ts`: new `budgets` state saved under `keepsake-budgets-v1`, loaded alongside the existing keys. No change to gift data or `migrateGift`.
- `src/routes/index.tsx`: `Tab` gains `"budget"`; the search, filters, "Add a gift" button and `GiftTable` are hidden on that tab and a new `BudgetView` renders instead. Uses the shared `Button`, the `field` input style (16px), `EmptyState`, and existing tokens only: `bg-primary` for Spent, `bg-primary/30` for Planned on a `bg-card` track. No new colors or fonts.
- `src/test/gifts.test.ts`: tests for Spent/Planned sums, wishlist ideas excluded, the viewer's own gifts excluded from rows and totals for both partners, children's gifts combined, private partner budget not readable by the other partner, remaining and over from Spent only, and two-decimal formatting.
- AGENTS.md: one rule that budget numbers come only from the pure helpers fed by visible purchases, and that partner budgets are stored per viewer.

## Optional ideas

- A small note such as "1 gift has no price yet" on a row, so a $0.00 doesn't look final.
- Pre-filled sample budgets for one or two people so the bar is visible on first run.
