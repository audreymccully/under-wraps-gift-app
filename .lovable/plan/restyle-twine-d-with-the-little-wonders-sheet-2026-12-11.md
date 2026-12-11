# Restyle Twine’d with the Little Wonders sheet

## Direction
Replace the current appearance with the uploaded Little Wonders style sheet. Keep the name **Twine’d** and tagline **Gifts, all tied up**; the sheet’s sample headlines are inspiration, not replacement app copy.

This is a direct restyle, not a theme picker. Leave the previously discussed floating prototype-settings button out of this change.

## 1. Apply the palette and typography
- Use white for the page canvas, with Ivory and Linen surfaces, fine Oat borders, Forest primary actions, Fern secondary accents and Espresso text.
- Keep antique gold to small decorative touches, and oxblood very sparing.
- Replace Cormorant Garamond with Bree Serif Regular for the logo and headings.
- Replace Inter with DM Sans for lists, forms, buttons and body text.
- Replace Pinyon Script with Caveat Bold for the existing tagline only, giving it the sheet’s handwritten feel.
- Keep fields at least 16px and maintain readable contrast; the sheet’s smaller sample type is not a reason to shrink the app’s controls.

## 2. Soften the existing controls and surfaces
- Give buttons and labels the sheet’s pill shapes, and cards and forms gentle rounded corners with fine outlines.
- Preserve the flat tab underline and full-width line beneath the tabs.
- Keep the current clean table on desktop and expandable rows on phones, including the separate Labels column on desktop.
- Use airy margins and an 8px spacing rhythm without adding decorative panels, photography, patterns, gradients or heavy shadows.
- Keep the gift, bow and other line icons consistent; maintain touch targets of at least 44px.

## 3. Preserve everything else
- Do not change gifts, sample data, browser saving, privacy rules, filters, notes, labels, totals, claiming, Bought/Wrapped checkboxes or list sharing.
- Keep existing saved-data keys untouched so refreshing does not lose anything.
- Do not add accounts, services, or new features.

## 4. Check and explain in small steps
- Check the new fonts, colors, buttons, tables, empty states, sharing preview and add/edit form at desktop and phone sizes.
- Check tab switching, filtering, editing, Bought/Wrapped controls and saved gifts after refresh.
- Run the existing tests and check the latest build results.
- Explain the typography/palette change first, then the softened controls, in short plain-English updates.

## Technical details
- The current palette and font families are centralized in `src/styles.css`; update semantic tokens there, preserving the existing token-based styling approach.
- Update the font stylesheet link in `src/routes/__root.tsx` to load Bree Serif, DM Sans and Caveat with the needed weights.
- Adjust presentation classes in `src/routes/index.tsx` and shared control variants where needed; do not alter gift helpers or the gift store.
- Review each semantic color’s contrast, particularly muted text, outlines and controls on the new white canvas.
- Update the project’s design guidance to reflect the new sheet during implementation.