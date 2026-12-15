# Under Wraps

Help me build a small, mobile-friendly gift tracker for two partners. This is a portfolio project, so version one uses only made-up data saved in the browser. No login, no database, no backend, and no real names or data.

Version one only:

- Two made-up partners (for example "Alex" and "Riley") and a "view as" toggle to switch between them.

- Two views: "Gift ideas for us" (wishlist items with links that other people could buy for either partner) and "Gifts we're buying" (gifts for other people).

- Each gift has: item name, recipient, who it's from, status (idea, bought, wrapped), storage spot, optional link and price.

- Both partners can edit every gift for other people.

- Gifts meant for a partner must be hidden from that partner. They should not appear in lists, search, filters or counts, and should not change any numbers the partner sees.

- If one partner buys something from the other's wishlist, save it as a separate hidden purchase and leave the recipient's wishlist view unchanged. Editing or deleting the wishlist idea must not erase that purchase.

- Include sample data on first run.

Note clearly in the app that the "view as" toggle only demonstrates the experience and is not real security.

Do not build yet: budget tracking, export, solo mode, AI chat, Supabase or logins. I'll add those later, one step at a time.

Before coding, propose a short plan and ask me about anything unclear. Then build in small steps, and explain each change in plain English. Don't connect Supabase or use Lovable Cloud for now.

Follow the attached style sheet closely. Use Cormorant Garamond only for the logo and large page headings, Inter for all lists, forms, buttons and body text (16px minimum in form fields), and Pinyon Script only for a rare short accent. Ivory #FAF6EE background, Linen #F2EBDD cards, Oat #DDD2BE borders, Forest #244A37 primary buttons, Fern #2F5D45 secondary, Espresso #2A2622 text. Antique gold #B8893A is for decoration and icons only, never text. Oxblood #801F18 is used very sparingly. Thin 1px rules, generous padding, corners 0-8px, no heavy shadows or gradients. Mobile first, with tap targets of at least 44px. Don't add styles that aren't in the sheet.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9b0fd9d3-7627-42a1-9020-de7d0be36a69).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
