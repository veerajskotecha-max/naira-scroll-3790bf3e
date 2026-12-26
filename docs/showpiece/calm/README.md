# The calm page: product page, offers and bag on white (26 Dec 2026)

The third trial. The owner turned down the tidied pages ("this is basic") and then the coloured trial in `../colour` ("this getting too gaudy"), and left the choice to us: "U decide but make it 10/10". This one stands between them. **A trial only. Nothing of this is in the live code, and nothing goes there without a new yes.** Private copy of the owner: https://claude.ai/artifact/3otRADKyQyYdLdm1oFGmR8

## What it is

- **White, and the stones bring the only colour.** The jewel's own close-up photograph fills the first screen edge to edge. Under it, small: the seven real stones, the name, the price, one line (what it is coated with and what it measures), one button, one line with cash on delivery and the offer. All of it fits Instagram's small browser (360 x 640) and even 320 x 568.
- **One effect.** A thumb drawn along the bracelet turns its stones to the next colour one by one; let go, and the rest follow, and the page is that colour's page. The name, the price and the lifted small stone change as soon as more than half of the stones have turned. Drawn back, nothing changes. After the first stroke the hint gives way to a quiet link, "Shown larger. See its real size". Once, by itself, the next colour comes in from the right, rests and goes out again, so that a visitor knows. There is one border between the two colours and it always lies in a gap between two stones, never across one. A piece of one colour has two pictures side by side instead, "Close up" and "Real size": it comes in large and shrinks under the thumb to its true size on a ruler.
- **She wears it**, one photograph from close by, right under the button, so that its upper edge shows at the foot of the first screen with the piece in sight; under it one line about the piece and the shop's own tip on how to wear it. Then the piece in the middle of a ruler at about its real size, with its facts in a few words pinned to the part they are about. Her ear photographs show five pairs larger than they are; the ruler says so. The measure on the first screen is a way there (for bracelets of a fixed length, to the wrist check).
- **Wear it with.** One photograph of her in three pieces. Two rows of small pictures change what she wears; under them three lines that can be ticked, each at its own price, one line for what the offer takes off, one total, one button.
- **"Will it stay gold?"** is answered in the open, in the shop's own words (3 years on the plating, made to resist tarnish), under a close-up of the real gold (for the bracelets their clasp, the largest piece of plain metal on them), not inside a fold. On the six gold-toned bracelets a whole sentence of a real review follows, never a part of one.
- **The folds** (details with care, delivery with the pincode, returns), each with its answer already under its name. Then **the pink gift box**, full width with one line under it; six real reviews without names; six more pieces, two on a line, each beside one of about its own height.
- **One crossed-out price for a family of colours, or none.** In Shopify four of the seven bracelets have one and three do not, so it came and went under the thumb. `evenWas` in `sums.ts` shows it only when every colour has it.
- **The bag:** when it arrives, right under the title; small photographs, each piece at its own price, one line for the saving, one total, the price when paid online, the shop's rating and the ways to pay right above Checkout. One line, not one per piece, says that a wrong size cannot be exchanged, and leads to the wrist check. Between them the one next step there is, and nothing at all once the free chain is in it.

## What was learned from the two that were turned down

- Too plain is a page where nothing can be remembered. Too gaudy is a page where the letters and the effects are larger than the jewel. Here the jewel is the largest thing on every screen and nothing is ever written across it.
- One gesture that says something true about the piece (it comes in seven colours) is worth more than five that only move.
- The lettering of the brand (Velista) has a 5 that reads as a 3. Numbers are always set in Jost.

## How it was rated

Four rounds, each by two critics who had not seen the page before (one shops, one is an art director), from pictures only. They were told nothing of the earlier scores.

| Round | Shopper | Art director |
| --- | --- | --- |
| 1 | 7.6 | 7.0 |
| 2 | 8.0 | 7.7 |
| 3 | 7.9 | 7.8 |
| 4 | 8.0 | 7.7 |

Between "too plain" (1) and "too gaudy" (10), where 5 is right, round 4 gave 4.5 and 4.4. The first screen got 8.5 and 8.3, the gesture 8.5, "Wear it with" 8.6. What held it back: the lower half was a tidy but ordinary shop, and the promise about the gold does not say what the customer gets if it fades. **The closing batch after round 4 (gift box, clasp, whole review, closer ears, clearer bag) has not been rated.** What is left cannot be solved in code: the facts about the metal and the assurance, and one photo shoot with the same woman in the same light with every piece at its true size.

## What is here

- `calm/` the components as they would stand under `src/components/calm/` (React, TypeScript, one plain style sheet; nothing the shop does not have). `Jewel.tsx` is the gesture, `Slides.tsx` the two pictures of a piece of one colour (`Ruler` is the true size), `Stones.tsx` the row of stones, `Wear.tsx` and `dress.ts` her in three pieces, `Story.tsx` the lower page, `Fit.tsx` and `fits.ts` the wrist check with a ₹500 note, `Photos.tsx` the photographs, `Bag.tsx` the bag, `sums.ts` every sum, always through the shop's own `promo.ts`, `giftOffer.ts` and `prepaid.ts`.
- `app/` the made-up shop around them: a local bag, no connection to the shop, no reporting.
- `kit/` the scripts that made the data and the pictures and that check the page.
- `p/` the pictures. All are the shop's own photographs, cropped or cut out. **Her slip is mustard in the shop's photographs and ivory here** (its light and folds are the photograph's own); the grey smudges around eight close-ups are cleaned to white; four baguettes have their stray purple stones at the blurred end corrected; the seven close-ups share one shadow, a picture of its own beneath them, so that no line shows where two colours meet (`kit/shade.py`); the small navy ring is toned to the navy of its own close-up; the green hoops are shown as the pair they are, cut from the shop's own still without the cardamom pod beside them; the blurred far side of the Molten bangle is left out; the close-up of the Carré bracelet is turned by 13 degrees so that it leaves the screen at the sides; one badly cut reflection inside the dome earring is mended (`kit/metal.py`). Nothing is generated.

## Before it can go into the real shop

1. Points 1, 2, 4, 6, 7, 8 and 11 of the list in `../colour/README.md` hold here too (choices of size and metal, sold-out state, adding three pieces in one request, prerender at phone width, pieces without a cut-out, saved codes, old browsers).
2. The teaching wave plays once per visit to a page; in the shop it should play once per shopper.
3. A real layout for computers. The trial shows the phone's page in the middle.
4. From the owner: which metal is under the gold, what the customer gets if the plating fades within 3 years, whether the Prism and Deco hoops are sold as a pair, the inner size of the Molten bangle, one true crossed-out price for all seven bracelets.

## Checks (`kit/`)

`audit.cjs` reads every word and every button on all 20 pages, in the wrist check, the photographs and the bag (size, contrast, touch areas, sideways scroll, missing pictures). `keys.cjs` keyboard, Back, motion switched off. `touch.cjs` the gesture step by step. `over.cjs` the bag, the wrist check, the photographs, the menu. `set.cjs` the set in every state. `folds.cjs` the folds and four pincodes. `sums.test.ts` 60,000 bags against the offer rules. `seats.test.ts` whether every set sits on her at eight widths (8,064). `load.cjs` what a slow line on a slow phone shows and when. `frame3.cjs` the packed page in a locked-down frame. `slides.cjs` the two pictures with a thumb and with keys, and the piece measured against its ruler. `teach.cjs` the hint the page plays by itself. `shift.cjs` what moves while the page loads (nothing may). `line.cjs` whether the small line of all 20 first screens stays one line at four widths. `quick.cjs` a quick walk through everything after a change. `room.cjs` the air between a jewel and the lines under it at four sizes. `more.cjs` the lines of the lower page and the bag. `turn.cjs` what the page says while the stones turn: name, price, stone and address always agree, also after quick strokes one upon the other and when she buys on the way. `bag.cjs` the bag from one piece to the free chain. `after.cjs` the link after the first stroke, where it leads, and that a stroke which starts on it still turns the stones. `lower.cjs`, `rest.cjs` the lower half, the full-screen photographs and the delivery fold in pictures. `first.cjs`, `real.cjs`, `wide.cjs`, `screens.cjs`, `strips.cjs`, `grid.cjs`, `ears.cjs` take the pictures the ratings were made from.

## The private link

One version of an artifact holds at most 512 files, and files of earlier versions stay in it. This page needs 196; the link is full because the coloured trial used others. A new picture therefore goes out under the name of one that no page uses any more: `AS=gift-box.webp:chain-velvet.webp node pack3.cjs <folder>` (earlier versions keep their own copy). Here it has its own name.
