# Under Wraps

NOTE: This is a portfolio project for fun. Feel free to fork but I may not review pull requests.


*Gift planning, kept secret.*

Under Wraps is a gift planner for two partners. You share one list of gifts for other people, but gifts meant for each of you stay hidden from the recipient.



**Live demo:** [https://under-wraps-gift-app.lovable.app](https://under-wraps-gift-app.lovable.app)

## What it does

- **Gift ideas for us:** a wishlist with links, plus who you'll suggest each idea to (a parent, a sibling, and so on).
- **Gifts we're buying:** gifts for other people, which both partners can edit, with stackable Bought and Wrapped badges.
- **Hidden gifts:** a gift meant for a partner never appears to that partner in lists, search or counts.
- **Per-person lists:** see how full each person's list is before you share it.
- **Export:** choose a person and items, preview them, and copy a clean list

## Important: this is a demo

- It uses **made-up people and sample data** only. The "View as" toggle demonstrates the experience and is **not real security**.
- Data is saved **in your browser**. It doesn't sync between devices, and clearing browser data will erase it.
- There are no accounts, no database and no backend.
- A real two-login version would need access rules enforced by a database. That isn't built here.


## Run it locally

You need Node.js and npm ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)).

```bash
git clone [under-wraps-gift-app](https://github.com/audreymccully/under-wraps-gift-app.git)
cd under-wraps-gift-app
npm install
npm run dev
```

Then open the address shown in your terminal.
 

## Build

Built with [Lovable](https://lovable.dev) and Claude Code.
Fonts: [Outfit](https://fonts.google.com/specimen/Outfit) and [Fraunces](https://fonts.google.com/specimen/Fraunces), both from Google Fonts.

## Design notes

- The core design problem: a list that's shared but private. Anything that could reveal a hidden gift (lists, search, counts, budget totals) follows the same rule.

