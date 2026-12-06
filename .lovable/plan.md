# Warmth and whimsy, without the clutter

Features, data and layout stay as they are. Only icons, wording and empty screens change.

## Step 1 — One small set of icons
- One line-icon style throughout (thin outlines, same size everywhere): gift, ribbon, tag, check, bell, star.
- Icons in Forest or Espresso; gold only on purely decorative touches (for example the small icon in the logo and in empty screens).
- Where they appear: tab names (gift / tag), Bought (check) and Wrapped (ribbon) badges, the "I'm getting this" action (star), the info note (bell or info).
- Every icon button stays at least 44px tall.

## Step 2 — Warmer, plain wording
- Buttons: "Add a gift idea", "Add a gift", "Save", "Never mind", "I'm getting this", "Put it back".
- Badges: "Bought", "Wrapped", "Not bought yet".
- Short, clear, no jokes or exclamation marks.

## Step 3 — Friendly empty screens
Each one: one small icon and one short line, centered, flat, thin Oat border.
- Gift ideas, nothing yet: "Add your first gift idea."
- Gifts we're buying, nothing yet: "Nothing on the list yet."
- Nothing wrapped (Wrapped filter): "Nothing wrapped yet."
- Empty person list (Suggest to filter): "No ideas for this person yet."
- Search or filters with no match: "Nothing matches. Try another filter."

## Step 4 — Script accent
- The script font stays only on the existing greeting under the logo ("for the two of us"). Nothing else uses it.

## Not doing
No patterns, snowflakes, gradients or heavy shadows; no new features or data changes. Form fields stay at 16px.

## Technical details
- Icons from lucide-react (already installed) with a shared size/stroke; a small `EmptyState` piece in src/routes/index.tsx chooses the message from tab, filters and search.
- Colors only through existing tokens (`text-primary`, `text-foreground`, `text-gold` for decoration).
- Check at phone size and desktop; tests unchanged.
