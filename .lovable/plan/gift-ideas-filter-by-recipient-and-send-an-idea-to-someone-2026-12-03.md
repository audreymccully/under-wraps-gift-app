# Gift ideas: filter by recipient, and send an idea to someone

## What you'll see
- On "Gift ideas for us", a "For" filter: All, Alex, Riley, Sam, Mia. Picking one shows only that person's list.
- Each idea can be sent to one outside person, such as "Alex's mom" or "Aunt Kate". The idea card shows "Sent to Alex's mom". Leave it empty if it isn't sent to anyone.
- Set it in the idea's add/edit form with a "Send to (optional)" field. It suggests names you've already used, and you can also type a new one.
- A "Sent to" filter on the same tab: All, Not sent yet, plus every name you've used.
- Search also matches the "sent to" name.
- Sample data gets a few sent ideas, for example Riley's socks sent to "Alex's mom".

## Privacy
- Both filters read only from what the current viewer may see, so hidden surprises stay hidden.
- Sending an idea doesn't change any purchase.

## Technical details
- Add optional `sentTo?: string` to `Gift` (wishlist only). Old saved data without it still loads.
- `matchesSearch` includes `sentTo`.
- Add pure helper `filterIdeas(ideas, { recipient, sentTo })`, with `sentTo` as "all" | "none" | name. Unit tests cover it.
- Filter state kept separate per tab; filter options built from `visibleGifts()` output.
