# The calm page: product page, offers and bag on white (26 Dec 2026)

The third trial. The owner turned down the tidied pages ("this is basic") and then the coloured trial in `../colour` ("this getting too gaudy"), and left the choice to us: "U decide but make it 10/10". This one stands between them. **A trial only. Nothing of this is in the live code, and nothing goes there without a new yes.** Private copy of the owner: https://claude.ai/artifact/3otRADKyQyYdLdm1oFGmR8

## What it is

- **White, and the stones bring the only colour.** The jewel's own close-up photograph fills the first screen edge to edge. Under it, small: the seven real stones, the name, the price, one line (what it is coated with and what it measures), one button, one line with cash on delivery and the offer. All of it fits Instagram's small browser (360 x 640) and even 320 x 568.
- **One effect.** A thumb drawn along the bracelet turns its stones to the next colour one by one; let go, and the rest follow, and the page is that colour's page. Drawn back, nothing changes. Once, by itself, a wave of the next colour passes along the stones and goes again, so that a visitor knows. A piece of one colour has its three photographs side by side instead (close up, worn, whole): an ordinary swipe, no effect.
- **She wears it**, one photograph from close by, then the piece on a ruler at about its real size with its facts pinned to the part they are about. The measure on the first screen is a way there (for bracelets of a fixed length, to the wrist check).
- **Wear it with.** One photograph of her in three pieces. Two rows of small pictures change what she wears; under them three lines that can be ticked, each at its own price, one line for what the offer takes off, one total, one button.
- **Four folds** (details, care and plating, delivery with the pincode, returns and exchange), each with its answer already under its name; six real reviews without names; six more pieces, two on a line, each right above its name.
- **The bag:** small photographs, each piece at its own price, one line for the saving, one total, the price when paid online, the shop's rating and the ways to pay right above Checkout. Between them the one next step there is.

## What was learned from the two that were turned down

- Too plain is a page where nothing can be remembered. Too gaudy is a page where the letters and the effects are larger than the jewel. Here the jewel is the largest thing on every screen and nothing is ever written across it.
- One gesture that says something true about the piece (it comes in seven colours) is worth more than five that only move.
- The lettering of the brand (Velista) has a 5 that reads as a 3. Numbers are always set in Jost.

## What is here

- `calm/` the components as they would stand under `src/components/calm/` (React, TypeScript, one plain style sheet; nothing the shop does not have). `Jewel.tsx` is the gesture, `Slides.tsx` the three photographs of a piece of one colour, `Stones.tsx` the row of stones, `Wear.tsx` and `dress.ts` her in three pieces, `Story.tsx` the lower page, `Fit.tsx` and `fits.ts` the wrist check with a ₹500 note, `Photos.tsx` the photographs, `Bag.tsx` the bag, `sums.ts` every sum, always through the shop's own `promo.ts`, `giftOffer.ts` and `prepaid.ts`.
- `app/` the made-up shop around them: a local bag, no connection to the shop, no reporting.
- `kit/` the scripts that made the data and the pictures and that check the page.
- `p/` the pictures. All are the shop's own photographs, cropped or cut out. **Her slip is mustard in the shop's photographs and ivory here** (its light and folds are the photograph's own); the grey smudges around eight close-ups are cleaned to white; four baguettes have their stray purple stones at the blurred end corrected; the green hoops are shown as the pair they are, cut from the shop's own still without the cardamom pod beside them; the blurred far side of the Molten bangle is left out. Nothing is generated.

## Before it can go into the real shop

1. Points 1, 2, 4, 6, 7, 8 and 11 of the list in `../colour/README.md` hold here too (choices of size and metal, sold-out state, adding three pieces in one request, prerender at phone width, pieces without a cut-out, saved codes, old browsers).
2. The teaching wave plays once per visit to a page; in the shop it should play once per shopper.
3. A real layout for computers. The trial shows the phone's page in the middle.

## Checks (`kit/`)

`audit.cjs` reads every word and every button on all 20 pages, in the wrist check, the photographs and the bag (size, contrast, touch areas, sideways scroll, missing pictures). `keys.cjs` keyboard, Back, motion switched off. `touch.cjs` the gesture step by step. `over.cjs` the bag, the wrist check, the photographs, the menu. `set.cjs` the set in every state. `folds.cjs` the folds and four pincodes. `sums.test.ts` 60,000 bags against the offer rules. `seats.test.ts` whether every set sits on her at eight widths (8,064). `load.cjs` what a slow line on a slow phone shows and when. `frame3.cjs` the packed page in a locked-down frame. `slides.cjs` the three photographs with a thumb and with keys. `room.cjs` the air between a jewel and the lines under it at four sizes. `first.cjs`, `screens.cjs`, `strips.cjs`, `grid.cjs`, `ears.cjs` take the pictures the ratings were made from.
