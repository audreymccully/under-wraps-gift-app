# Share a "Suggest to" list

Everything stays in this browser with the made-up data. No download file, sharing links, email or backend.

## Step 1 — List header in the filter
- When you pick one person in the "Suggest to" filter (not "Anyone" or "Not assigned yet"), a small header appears above the table: the person's name, their idea count and a "Share list" button.
- If the list was marked sent, the header shows "Sent to Mom on Dec 6, 2026" and a "Clear" button.
- If ideas on that list were added, edited or removed after it was sent, the header shows a small note: "Changed since sent."

## Step 2 — Share panel
Opens from "Share list", flat and in the same style as the add form:
- One checkbox row per idea on that person's list, all ticked to start.
- A "Gift for" toggle, on by default, that groups the list under each person it's for. When it's off, the list is a single plain list.
- An "Include notes (like color or size)" toggle, off by default.
- A preview box showing exactly the text that will be copied. It updates as you tick and untick.

## Step 3 — Copy and mark as sent
- "Copy list" copies the preview text. It shows "Copied" when it works, or a short "Couldn't copy" note if the browser blocks it.
- After copying, a "Mark as sent" button appears. It saves "Sent to [person] on [today's date]" for the whole list, not for single gifts.

Example of the copied text:
```text
Ideas for Riley
- Linen apron — https://example.com/apron
- Herb planter (notes: terracotta)

Ideas for Sam
- Wooden train set — https://example.com/train
```

## What never goes in the text
Price, storage spot, Bought/Wrapped, who is getting it, and anything from other people's lists. The list is built only from ideas you can see in the current view.

## Technical details
- A pure helper in src/lib/gifts.ts, `buildShareText(ideas, { groupByFor, includeNotes })`, writes only name, link, recipient (as a heading) and notes when that toggle is on. Its input comes from `visibleGifts()` and `suggestTo === person`. Tests check that price, storage, status and buyer never appear, the grouping, and the notes toggle.
- Sent state lives under a new localStorage key in use-gift-store: `{ [person]: { sentAt, fingerprint } }`. The fingerprint is a short string built from the shared fields of that person's ideas. When the current fingerprint doesn't match the saved one, the header shows "Changed since sent." Gift records don't change.
- Copying uses `navigator.clipboard.writeText`. Every control is at least 44px tall, and the preview is in Inter at 16px.
