# Shop scorecard, 23 December 2026

The owner asked for the shop to be rated at every stage, separately by a conversion expert, a UX designer, a UI designer and a graphic designer. Four separate reviews scored the same phone screens; stages were marked only by letters (Q = before, R = after, P = white, S = white with tints).

| Out of 10 | Before | After (ivory) | White | White + tints |
|---|---|---|---|---|
| Conversion | 6.9 | 7.6 | 7.7 | 7.7 |
| UX | 5.9 | 7.2 | 7.1 | 7.2 |
| UI | 5.0 | 7.6 | 7.2 | 7.3 |
| Graphic | 5.4 | 7.4 | 6.9 | 7.0 |
| **Average** | **5.8** | **7.5** | **7.2** | **7.3** |

By page, before / after / white / tints: Shop All 5.0 / 7.9 / 7.7 / 7.7, product page 6.8 / 7.8 / 7.6 / 7.7, bag 6.7 / 7.4 / 7.4 / 7.4, menu 5.9 / 7.1 / 7.1 / 7.1, home 4.6 / 4.9 / 4.9 / 4.9.

## What went into the live code

- `fe7e7cc`: Shop All and the product pages stand on white, buttons plain (owner: "Ship it live").
- `5d7e437`: the tints of the chosen colour are back on those white pages (owner: "Keep colors tints for colors u had on", then "Ship live"). Wash behind name and price, the chosen colour's own frame and fill, the thin line over the pinned buttons. Ring sizes, Add, All, Buy now and Add to bag stay plain.
- Checks on `5d7e437`: 1,585 of 1,586 tests (only the old `useReels` failure), types and lint clean, 304 of 304 pages, 285 other pages identical to the version before.
- Shoppers see it only after Publish is pressed in Lovable. At 09:53 UTC it was not yet pressed.

## Fixes, biggest gain first (none is built)

1. Home page about jewellery (all four, about +0.5). Outfits come first, then one yellow gold ring with "Rhodium finished" under it, no price and an Enquire button.
2. Cash on delivery, 7-day returns and the arrival date on the first product screen, only where true (+0.3).
3. One page colour from start to finish: carry white through home, category pages, menu and bag, or go back to ivory. The owner's choice; they asked for white on Shop All and the product page only.
4. The offer in full: "Any 2 pieces: extra 10% off, this one ₹1,079", and savings steps that do not look like unticked boxes (+0.2).
5. Colour squares, price steps and filter on Rings, Earrings, Necklaces and Bracelets too (+0.2).
6. After a tap on a category, 67 of the first photo's 194 px sit under the tabs (`Jewellery.tsx`, the scroll to the sticky row has no margin). Keep a small "In bag" mark on a card that was added (+0.2).
7. With Emerald chosen, photos 2 to 4 are still the ruby pair, on a phone too (+0.1).
8. Small repairs: the 4:5 photo frame cuts a tenth off each side of the square size-guide photo, on all 219 pieces that have one (text touches the edge; a few labels are cut, such as "8 mm" and "22 mm"); the Filter panel shows stock labels ("Naira Petite 209", "Demi fine 209"); the same stone is "Clear" on the card and "Crystal" on its page; a floating "00" on computers (`ScrollBloom.tsx`).

Checked and dropped as wrong: a missing arrival date, a ring going into the bag without a size (it is one adjustable ring; every size shows as in stock), the "Added" plate looking grey.

The scores are design judgements, not sales results.

## Files

`result.json` holds every number on the scorecard page; `make_result.py` works it out from the reviewers' own files; `build.py` fills `template.html`. The page is private to the owner (artifact `e31c5d87-4abb-4706-b094-e1f65916606a`). Kit: `last.cjs` (last check on a build), `stage.cjs` and `tintstage.cjs` (the pictures), `size-guides.py` (which size guides the frame trims).
