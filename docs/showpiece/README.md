# Showpiece: the shop's look

**Status, 23 Dec 2026: in the shop's live code** (`main`, commit `edd531b`,
pushed on the owner's word). Shoppers see it once the owner presses Publish in
Lovable. On the day of the push nairaflore.com still served the former look.

**Waiting for a yes:** the calm white product page, offers and bag, in `calm/`
(26 Dec 2026). A trial on a private page; nothing of it is in the live code.

**Turned down by the owner:** the tidied pages in `tidy/` ("this is basic") and
the coloured trial in `colour/` ("getting too gaudy"). Do not offer them again.

How it is built, and the rules it follows, are in the project's `CLAUDE.md` on
`main`, under "The Showpiece look". This file is the story, the evidence and
what is left.

## The owner's words, in order

> Check our conversuons guidance and online conversuin store guidance in depth
> and make pdp 10/10 and shop all page 10/10- make new varstuins and show me so
> i approve, no changes will go live till we approve we will work daily till it
> foes 10/10

> Work on phone giew and make it crazy 10/10 color matched coded animations
> everything crazy resesfch award winning featires we can ads
> Make kt better it doesnt have wow dactoris

> Find better websites didnt like these C also use real inages if stones real
> colors so it looks real nothing shd loom ai

> Make all colors like this full and silver gold foesnt look ekegnent make it
> wlegant and show me final preview

> Ship this live what uve worked on for now too and show me any other good
> varstuons u r making improvement slater

The last one was taken as a yes to what the review page showed, with the new
order of pieces it was built on (`eac998a`). It is one yes, for that work. New
versions are shown first and need their own.

## What went out, and what did not

Went out: Shop All and the 30 category pages, the card, the product page, the
bag, the menu, and the new order of pieces (reel pieces and best sellers
first). The look is shop-wide, so home, Gifting, The Golden Hour, Bold Nocturne
and the two bracelet ad pages took its header, names, buttons and cards.

Did not go out:
- **Three unfinished ideas**, saved here as `parked-ideas.patch` (branch
  `shop-look-next`, `3e1a8d1`, on top of `59601d8`): a colour's own photograph
  across the shop, a full-width card, and the stones to choose from under the
  price. Never seen in a browser, no tests. Known to need fixing: `ToneBand`
  must set its prefetch flag inside the 900 ms timer and its `under` photo with
  `useLayoutEffect`.
- **Colour swatches between similar pieces**, `similar-links-swatches.patch`
  (`a9c5124`). Still waits for its own yes.

## Going back

Going back for everyone is one word: `LIVE` in `src/lib/look.ts`, from "c" to
"now", then Publish. For one visit, `?look=now` at the end of a link shows the
former shop. When the owner is settled, "c" becomes the page itself and the
other looks and the switch go.

## Checks on `edd531b`, and results

- Tests: 1,577 of 1,578. The one that fails is the known
  `src/hooks/useReels.test.ts` "uses the signed urls when signing works".
  Types and lint clean. 304 of 304 pages built.
- Untouched against the live code before it: `src/contexts`, `shopify.ts`,
  `promo.ts`, `pixel.ts`, `fastrr.ts`, `giftOffer.ts`, `pairings.ts`,
  `index.html`, `main.tsx`, `supabase`, `scripts`.
- Reporting, step by step on both shops: PageView, ViewContent, AddToWishlist
  and AddToCart go to Meta with the same values. One difference, by design:
  Clarity's `bag_opened` is counted less often, because an Add on Shop All or a
  category page no longer opens the bag. Do not read that fall as a loss.
- Landing on Shop All, phone, 4 Mbps, processor slowed three times, from this
  machine (so no real network distance): first paint 1.23 s before, 0.89 s now;
  layout shift 0.19 before, 0.002 now. Product page 0.82 s before, 0.76 s now.
- A quick flick down Shop All, processor slowed four times: more than a third
  of the grid bare for 466 ms before, never now.
- 26 pages at phone size and 16 at computer size, both shops: no new errors, no
  broken pictures, no sideways scroll.
- The three old faults are gone: the category row stays under the header (it
  leaves on the way down and returns on the way up), a plain link opens on the
  chosen colour's photo, the offer strip is 9.2 : 1 (it was 1.95 : 1).
- The bag shows about 0.1 s after the finger lands.

Not checked: a real iPhone or Android phone, Instagram's own browser, any
effect on sales.

## Old faults seen on the way, not fixed

- On a phone the top of the heading sits under the header on Privacy, Terms,
  Exchange & Return and FAQs. The same before and after this work.
- Two photos in Shopify: "Silver" of `tubogas-dome-ring` carries a gold photo;
  "Sky Blue" of `clover-garland-bracelet` shows pink stones.
- 11 pieces name no metal or stone in their listing, so they show only under
  All: Bold Dome Huggies, Quatrefoil Éclat Studs, Baguette Halo Drops, Torsade
  Huggies, Petite Square Huggies, Petite Bow Studs, Molten Panel Bangle, Prism
  Cluster Studs, Duo Link Necklace, Duo Link Bracelet, Roman Numeral Trio Ring.

## Six calls, all in as advised, all open to the owner

1. Add keeps the shopper in the shop. 2. One card for each piece, its colours on
it (watch add-to-bag on the 23 pieces with colours for two weeks). 3. The row of
colours. 4. Swiping a card's photos. 5. The first photo is the chosen colour's.
6. Buttons stay black; the tint can go deeper.

## Stopped, to be offered once

The owner asked for a study of "bluorang , nishorama and mokobara level of
everything elegance buttons and smoothness" (23 Dec 2026), then pressed Stop.
Not to be resumed without a word from them. Known so far: bluorng.com sends
every visitor to a password page (do not try to get round it); Nishorama opens
at row.nishorama.com; mokobara.com is open.

Also not finished: the write-up of the five American shops studied (Melinda
Maria, Ring Concierge, David Yurman, Tiffany & Co., Spinelli Kilcollin). What
they share that the shop lacked: a jewel filling the screen on a strong colour,
and the stone choice on the first screen. That is what the parked ideas try.

## Still waiting on the owner

- Publish in Lovable, then a look at the live shop.
- Any of the six calls they want changed; whether it has the wow.
- The colour swatches between similar pieces (`a9c5124`).
- Their Fastrr test checkout of ₹4,000 or more for the free chain.
- Optional offers: a prepaid write-up; a Monday report on prepaid share and
  returns to origin.

## The review page

"Naira Showpiece look", private to the owner:
https://claude.ai/artifact/4EKNeWHFjYYAQ65tkv42tP. Its source is
`review-page/index.html`; the clips and pictures live in the page itself. Read
the live page before changing it, and change words with small edits.

## The research (pages re-read on 19 Dec 2026)

The quotes are from the pages, fetched by helpers that day. The three sales
tests come from agencies that sell this kind of work.

- Progress bar with tier markers in the cart: "+24% revenue per visitor vs
  control, with an 88% probability to beat it, 119 orders vs 94"; the page
  calls it "directional".
  https://convertibles.dev/blogs/case-studies/free-shipping-progress-bar-tier-upgrade-case-study
- Several photos on product cards (a coffee shop): "On mobile, conversion rate
  increased 20%, revenue per visitor rose 11%"; "Desktop ... conversion rate
  fell 12%". No sample size.
  https://blendcommerce.com/blogs/ab-tests-shopify/increase-mobile-conversion-multi-image-product-cards
- Colour swatches on cards, tested with two other changes, 39 days: about
  1,200 more product page visits, add to carts 4,913 against 4,914, revenue
  per visitor 3.1% lower, orders 839 against 848, no winner.
  https://convertibles.dev/blogs/case-studies/color-swatches-product-cards-case-study
- Speed (commissioned by Google, run by 55 and Deloitte): "A 0.1 second
  improvement of mobile site speed increases conversion rates by 8.4% for
  retail sites". https://web.dev/case-studies/milliseconds-make-millions
- Motion length: "the duration of most animations should be in the range of
  100–500 ms". https://www.nngroup.com/articles/animation-duration/
- telfar.net: People's Voice Winner, 2025, Fashion, Style & Beauty websites
  (not the juried winner).
  https://winners.webbyawards.com/winners/websites-and-mobile-sites/general-desktop-mobile-sites/fashion-style-beauty
- View Transitions support: 93.33% of use (caniuse, Nov 2026).
  https://caniuse.com/view-transitions
- 360 views: "83% did not even try using the 360-feature on the product pages
  where it was available".
  https://baymard.com/ecommerce-design-examples/43-video-and-360-views
- Pulsing buttons: "The control beat the variant in the majority of cases".
  https://recart.com/laboratory/animated-pulse-for-collapsed-button-experiment
- Also cited: https://www.nngroup.com/articles/scrolljacking-101/ and
  https://www.awwwards.com/websites/winner_category_ecommerce/

Said on the page with hedged wording, not re-checked: OLIPOP tints each page
to its flavour; AR often fails inside Instagram on iPhone.

Left out on purpose: scrolling the page takes over, long scroll stories, AR
try-on and 3D spins, pulsing buttons, banners that play by themselves,
animation libraries.

## The kit (`kit/`)

Scripts for the browser checks and the recordings. Every one goes through
`sp.cjs`: cart calls are answered by a made-up cart, Fastrr, Shiprocket and
reporting hosts are refused, Supabase is read-only. The paths inside the `.sh`
files are those of the session that made them.

- `full.sh`: tests in two halves beside types and lint, then the page build.
- `distserve.cjs <dist> <port>`: serves a build as the live site would.
- `film.cjs`, `sheet.py`: a landing filmed on a slow phone, and its frames laid
  out. `fling.cjs`, `empty.py`: a quick flick, and how long the grid was bare.
- `flows.cjs <new> <before>`: the behaviour check (sticky row, first photo, Add
  on every kind of page, menu, search, wishlist, the former look).
  `firstbag.cjs`: finger to bag. `events.cjs`: what is reported, step by step.
- `pages.cjs`, `tops.py`: every kind of page on both shops, and first screens.
- `same.cjs`: two builds compared pixel by pixel. `swatch.cjs`: the stone cuts.
- `rec3.cjs`: the four clips. `page.cjs`: the review page itself.
- Older, from the first rounds: `rec.cjs`, `c2` to `c4`, `crit.cjs`,
  `railcheck.cjs`, `chips.cjs`, `tones.cjs`, `stills.cjs`, `phone2x.cjs`,
  `pagecheck.cjs`, `clipcheck.cjs`, `gems/`.
