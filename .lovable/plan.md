# "Suggest to" lists on Gift ideas for us

## What changes
1. **Rename "Sent to" to "Suggest to"** everywhere on the ideas tab: in the add/edit form (one person per idea, typed or picked from names already used, e.g. Mom, Mother-in-law, Sibling, Cousin), in the badge, in the detail view and in the dropdown filter. Ideas you've already marked "Sent to" keep their person.
2. **Person cards act as a filter.** A row of small cards sits above the ideas table, one for each "Suggest to" person plus a "Not assigned yet" card. Each card shows how many ideas are on that list. Tapping a card filters the table to that list (it does the same thing as the "Suggest to" dropdown and keeps it in sync). Tapping it again, or picking "All", clears the filter.
3. **Optional target per list.** Each person card has a small "Set target" control. When a list has fewer ideas than its target, the card shows a gentle note in plain text, such as "2 of 4 — 2 more to go", next to a thin Fern rule. Oxblood and alarm styling stay out of it. Lists with no target just show their count.
4. **Sample data** gets a few made-up "Suggest to" people (Mom, Mother-in-law, Cousin) and one sample target, so the feature has something to show the first time you open it.

Each idea can be suggested to one person only, and export still isn't included.

## Privacy
Counts on the cards come from the same visible-ideas list the table uses, so nothing hidden from the viewing partner changes their numbers.

## Build steps
1. Data: rename the field, upgrade saved data, add a browser-saved table of targets by person name, update the sample data and the tests.
2. Form, badge, details and dropdown: change "Sent to" to "Suggest to".
3. Person cards with counts, the "Not assigned yet" card and tap-to-filter.
4. Targets: set or clear a target, plus the below-target note.
5. Check everything at phone and desktop sizes.

## Technical details
- `src/lib/gifts.ts`: `sentTo` becomes `suggestTo`. `migrateGift` copies `sentTo` into `suggestTo`. `filterIdeas` takes `suggestTo`. New pure helper `suggestLists(ideas, targets)` returns `{ name, count, target?, below }` for each person plus the unassigned bucket. Unit tests cover the counts, the unassigned bucket and the below-target rule (count < target).
- `src/hooks/use-gift-store.ts`: stores `targets: Record<string, number>` in localStorage next to gifts, with setter functions.
- `src/routes/index.tsx`: a `SuggestCards` strip above the shared `GiftTable`. Card selection and the dropdown share one state value.
- Who sets targets follows the open question: shared by both partners for now, unless you say otherwise.
