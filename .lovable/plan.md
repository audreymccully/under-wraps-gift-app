# Add “I’m getting this”

## What changes
1. On an unclaimed wishlist idea for someone else, replace **Buy this** with **I’m getting this**.
2. Claiming creates a separate gift in **Gifts we’re buying**, starting as **Not bought**. The original idea stays unchanged, so editing or deleting it cannot erase the purchase.
3. For a partner’s idea, the purchase and “getting this” label remain completely hidden from that partner and visible to the claiming partner.
4. For Sam or Mia, the purchase appears in both Alex’s and Riley’s **Gifts we’re buying** lists, and the idea shows who is getting it.
5. Keep the current sample data, styling, filters, tables and browser-only storage. Add no backend or other features.

## Build steps
1. Update the wishlist-claim helper and its tests for partner privacy, children’s shared visibility and the initial Not bought status.
2. Update the button wording and verify the visible labels in both partners’ views.
3. Check phone and desktop behavior, including persistence after reload.

## Technical details
- `src/lib/gifts.ts`: the existing wishlist-to-purchase copy keeps `sourceIdeaId`; its initial `bought` value becomes `false`, with `wrapped` also `false`.
- `src/routes/index.tsx`: rename the action to **I’m getting this**; continue deriving claim labels only from gifts the current viewer may see.
- `src/test/gifts.test.ts`: assert that a partner recipient sees no new purchase or claim information, while both partners see claims for Sam and Mia.
