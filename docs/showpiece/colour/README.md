# The colour field: a new product page, bag and offers (25 Dec 2026)

The owner's words: "No this is basic, make it crazy and 10/10, keep improving and changing completely till 10/10 and show me trial" (said of the tidied pages in `../tidy`), and before that "not home page". **A trial only. Nothing of this is in the live code, and nothing goes there without a new yes.**

## What it is

One idea carried through: every piece stands on the deep colour of its own stone, and the shop's own photographs are something to go into, not a row to swipe.

- **First screen.** The real jewel, cut out of its own photograph, large on a set painted in the page's colour from the light of that same photograph. One word in the shop's lettering runs through the jewel: behind the front of it, before the back. Under it the name, what it is, the size, the shop's rating, the price, one button. The other colours are real stones; a thumb drawn along them floods the page with each colour, cut like the stone. A light passes over the jewel once and then follows the thumb.
- **Into the jewel.** Scrolling goes towards one stone and into it. The flat top of a cut stone opens as a clear window with bevelled edges, and she stands in it in her own colours, wearing the piece. A pearl, a silver heart or white enamel mirrors her instead, in the page's one colour, and an open hoop is simply gone through; there a window with cut edges then opens her colours.
- **The offer is worn.** She folds together like a curtain into one of three strips: ear, neck, wrist. The other two are still open, in the page's one colour with only the jewel in its own. A swipe shows the next piece, a touch puts it on: her colours flood the strip and the headline says the rupees saved. With the third piece the strips draw together into **one photograph of her wearing all three**, and from then on any of the three can be changed on her (`Worn.tsx`, `dress.ts`).
- **Below.** A camera travels along the bracelet's own close-up while the stones are counted; the piece on a ruler at about life size, with a way to measure a wrist with a bank note and the slimmer and the bigger one named beside it; one real review, large; the photographs (a touch fills the screen, another shows all of it); four answers as full lines (delivery, cash, plating, faults), the first of which turns into the date once a pincode is typed; the other reviews; the other pieces, each on its colour. A touch on one carries its picture over to its page.
- **The bag.** The pieces grow into it out of the photograph as blocks in their own colours, larger the fewer they are. One goal at a time (extra 10%, extra 20%, the free chain), a chain that is laid along the seam as the total grows and closes at the exact rupee; for the chain only pieces are offered that really earn it. The pincode can be typed here too. One total with what it saves, the price when paid online, the rating and the ways to pay right above Checkout.

The trial holds 34 pieces, 20 of which open as pages. The owner's copy (private): https://claude.ai/artifact/3otRADKyQyYdLdm1oFGmR8

## What is here

- `colour/` the components as they would stand in the shop's code under `src/components/colour/` (React, TypeScript, one plain style sheet, no animation library, nothing the shop does not have). `Stage.tsx` is the film, `film.ts` its geometry, `gem.ts` the drawing of her inside the stone (a small WebGL program, with a plain fallback for phones without it), `Band.tsx` the strips, `Worn.tsx` and `dress.ts` her in all three, `Pin.tsx` the pincode, `Bag.tsx` the bag, `sums.ts` every sum.
- `app/` the made-up shop around them: a local bag, no connection to the shop, no reporting.
- `kit/` the scripts that made the cut-outs and that check the page (below).
- `p/` the pictures the trial uses, all cut, cropped or toned from the shop's own product photographs. Nothing is generated. Three things are painted from the photographs' own light: the ground each jewel lies on, the shadow under it, and the far strand of the knot bangle.

Things about the pictures that cannot be guessed from the files:

- `-lobe` and `-arm` are the ear and the forearm cut out of their own photographs for the picture of her in all three. `kit/set/ears.json`, `arms.json` and `necks.json` say where they sit, in centimetres of her; `kit/set/none.cjs` counts the sets that would not fit at a given screen (they stay strips).
- Cut-outs keep a sliver of skin where a pearl or a chain lies against it. `noskin` in `kit/people.py` takes it out, with safe areas for gold, enamel and the pearls themselves; `true` in the same file makes whites white.

- `<key>-face.webp` of a polished piece (the silver heart, the pearl, the white enamel) is three pictures one under the other: the face in its own colours, how its light slopes across, how it slopes down. The last two bend her in the mirror; the number `skin` in `colour.json` says by how much. What such a face mirrors black in its photo is taken out of the mirror (`BLACK` in `kit/face.py`), because it lay across her like a garment.
- In every picture of one colour her orange satin slip stands darker than its own light (`dress()` and `SATIN` in `kit/warm.py`). Without its colour the satin is as light as skin, and she would seem to wear nothing.
- Four close-ups of the baguettes in the shop have purple stones left at their blurred far end. The trial uses corrected copies (`kit/mauve.py`).

To try it on a computer: put `colour/` back at `src/components/colour/`, point the alias `@` in `app/vite.config.ts` at `src/`, `npx vite build`, then `node kit/serve.cjs dist 4811`. `node kit/pack.cjs page` makes one page and its pictures for a private artifact.

## Facts it keeps to

- Prices, crossed-out prices, sizes, metals and care come from the shop's own product text; `kit/colour.py` holds them in one place. Three baguettes have no MRP in the shop, so none is shown. Where the shop does not name the metal, the trial does not either.
- Every sum goes through `sums.ts`, which calls the shop's own `promo.ts`, `giftOffer.ts` and `prepaid.ts`. No price is worked out in a component. The lines always add up to the total, to the rupee; a piece that is not picked yet says on its button what it adds, not what it costs alone.
- "Free delivery · COD", "3-5 working days", "3-year assurance on the plating", "Faulty? Tell us within 7 days": as the shop's own pages have them. "Cash on delivery on most pincodes", because some are prepaid only. 4.5 is the shop's rating and is always called that. No countdown, no counts of buyers, no invented scarcity.
- Reviews are six of the seven real ones from `src/data/reviewWall.ts`, without names and without customers' photographs in the trial.

## Before it can go into the real shop

1. Sizes and metals have to be chosen on the page (rings: US 6 in stock, 5 and 7 made to order; the knot bangle also comes in silver); sold-out state; `cartKeyOf`, `choiceNeeded`, the ViewContent event, the canonical link and the product data from `JewelDetail.tsx`.
2. `CartContext.tsx`: three `addItem` calls at once make three carts. One request with three lines, or one after the other. Add and Checkout need a waiting state and an answer when they fail.
3. `src/index.css` gives `html, body` `overflow-x: hidden`, which makes the body its own scroll box and stops the sticky stage. While this page is mounted: `html.cl-on body { overflow-x: visible }`.
4. `scripts/prerender.ts` saves pages at computer width: save this one at phone width, with the film's layers hidden in the style sheet until the script runs.
5. Safari throws when a page writes its history too often. The trial catches that; `src/hooks/useBackToClose.ts` does not.
6. Pieces without a cut-out, a close-up or a worn photograph need a plain first screen in the same colours. The shop has about 190 pieces in stock, the trial has pictures for 34.
7. Pieces that are not for ear, neck or hand need a place of their own; saved codes (`getPromoCode()`) must show in the totals.
8. Browsers without container units (iOS before 16) need the plain page.
9. A real layout for computers. The trial shows the phone's page in the middle of the colour.
10. The picture of her in all three needs an ear or a forearm cut out of each piece's worn photograph (23 of them are made). Pieces without one stay in the strips, which then work as before.

## Checks

`nine.cjs` seventeen things tried with a thumb (Back, double taps, picking on the next page, the photographs, the graphics chip taken away in the middle). `audit.cjs` + `audit.py` read every word on the page and in the bag (size, contrast against what is really behind it, touch areas, sideways scroll). `hands.cjs` keyboard, Back, pincode, reduced motion. `run.cjs` what each frame costs on a phone slowed four times. `load.cjs` what a slow line shows and when. `frame2.cjs` the packed page in a locked-down frame. `dockfit.cjs` whether price and button fit side by side at every width; `cover.cjs` that the first picture covers the page until it is ready; `set/pinfit.cjs` every date at every width; `set/calm.cjs` the way in with motion switched off; `set/moment.cjs` the moment the strips become one photograph; `set/bagrun.cjs` the bag growing out of it; `set/none.cjs` which sets cannot be put together. `held.cjs`, `stuck.cjs`, `wide.cjs`, `list.cjs`, `count.cjs`, `wordrace.cjs` one thing each, said in their first line. `see.cjs`, `round.cjs`, `firsts.cjs`, `parts.cjs`, `carry.cjs` take the pictures the ratings were made from.

`build.sh` checks the types and builds. `round5.md` lists what the fifth round changed and which rating asked for it.
