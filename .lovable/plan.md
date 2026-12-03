# Gift tracker — version one

A small, phone-first gift tracker for two made-up partners, Alex and Riley. Everything is saved in the browser, with sample data on first visit.

## What you'll see
- Header with the logo, a "View as: Alex / Riley" switch, and an info icon that opens a short note: "This switch only demonstrates the experience. It is not real security."
- Two tabs:
  - **Gift ideas for us**: wishlist items for Alex, for Riley and for their made-up children (for example "Sam" and "Mia"), with links others could use. Either partner can add or edit ideas on every wishlist.
  - **Gifts we're buying**: gifts for other people (friends, family), which both partners can add, edit and delete.
- Search plus filters for status (idea, bought, wrapped) and recipient, with counts.
- Add/edit form: item name, recipient, from, status, storage spot, optional link and price.

## The privacy rule
- Anything meant for the person you're viewing as is left out before the screen shows anything: lists, search, filters and counts never see it.
- "Buy this" on your partner's wishlist idea makes a **separate hidden purchase** (a copy that remembers which idea it came from). Your partner's wishlist looks exactly the same as before.
- Editing or deleting the wishlist idea never touches that purchase.
- The buyer sees the purchase under "Gifts we're buying", marked as a surprise for their partner.

## Build steps (one at a time, each explained)
1. Style setup: colors, the three fonts, buttons and cards from your style sheet.
2. Sample data and browser saving; the view-as switch and its demo note.
3. "Gifts we're buying" list with add, edit, delete, search, filters and counts.
4. "Gift ideas for us" wishlist, plus "Buy this" creating a hidden purchase.
5. Tests for the hiding rules, then a check on a phone-sized screen.

## Technical details
- Single route, TanStack Start; state in a small store saved to localStorage (read only in the browser to avoid server/browser mismatch).
- Data: `gifts[]` with `kind: "wishlist" | "purchase"`, `recipient`, `from`, `status`, `storage`, `link?`, `price?`, `sourceIdeaId?` (purchases only, no live link to the idea's data).
- One function `visibleGifts(all, viewer)` drops every gift whose recipient is the viewer and that is a purchase; every list, search, filter and count reads only its output. Unit tests cover it.
- Fonts loaded via a link in the page head; colors as tokens in styles.css.
