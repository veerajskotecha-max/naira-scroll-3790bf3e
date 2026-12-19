# Showpiece: a bolder phone look, for review (19 Dec 2026)

**Status: preview only. Not approved. Not live. Not on `main`.**
The owner's rule for this work: "no changes will go live till we approve".

## The owner's ask

First round (two quiet looks, "Quiet" and "Atelier", were shown):

> Check our conversuons guidance and online conversuin store guidance in depth
> and make pdp 10/10 and shop all page 10/10- make new varstuins and show me so
> i approve, no changes will go live till we approve we will work daily till it
> foes 10/10 . For now stidy nishirana and bluranf lages and websute find hiw
> text us smaller and images bugger minninla buttons elegnrt color coded matched
> offers bundles and shop all pages and also change fonts for naviagtui meenu
> make it elegant readable

Their answer to those two looks:

> Work on phone giew and make it crazy 10/10 color matched coded animations
> everything crazy resesfch award winning featires we can ads
> Make kt better it doesnt have wow dactoris

My reading (mine, not the owner's words): phone view only; colour matched to
each piece; real motion; research what award-winning shops do and add what
fits; the quiet looks were too flat. "bluranf" is Bluorng (bluorng.com).
"nishirana" is still unidentified: ask for the name or a link.

## What Showpiece is

A third preview look, behind the same switch as the first two. A link ending
in `?look=c` shows it and keeps it for the visit (`sessionStorage` key
`naira-look`, `html[data-look="c"]`); `?look=now` goes back. Without the word
the site is exactly today's. `a` is Quiet, `b` is Atelier, `c` is Showpiece.
The switch is removed and the chosen look becomes the page before any merge.

What a shopper meets, in order:

1. **Shop by colour.** A row of colour gems under the title (`ToneRail`), with
   counts. A piece sits under its metal and under each stone colour it comes
   in. Colour words only (Green, never Emerald): the stones are cubic zirconia.
2. **One card per piece** (`ShowCard`). Colours are small gems on the card; a
   tap changes the photo, price and link. A sold-out colour never leads.
3. **Swipe a card's photos**, up to three. Extra photos download only after a
   swipe. The size guide and gift box photos never appear on a card.
4. **Add stays in the shop.** A small Add on the photo; the photo flies to the
   bag, the count pops, Android gives one 10 ms tick.
5. **An offer bar that counts up** (`OfferDock`): what one more piece earns,
   from the real offers (10% at two, 20% at three, the free chain at ₹4,000).
6. **The photo grows into the product page** (View Transitions by hand:
   `document.startViewTransition(() => flushSync(navigate))`, since the router
   is in declarative mode). Back returns to the same place.
7. **The product page takes the piece's colour**: a light tint, the lines, the
   chosen chip. Every button stays black.
8. The category row slides away on the way down and returns on the way up; the
   menu arrives line by line.

Colour table (`src/lib/tone.ts`, fill / deep / wash):

| Tone | Fill | Deep | Wash |
|---|---|---|---|
| gold | `#C99A4C` | `#7D5E24` | `#F6EAD3` |
| silver | `#BFC5CC` | `#565D65` | `#ECEEF0` |
| rose | `#D9A28E` | `#8C5441` | `#F8E6DE` |
| pearl | `#EADFCF` | `#6E6253` | `#F5EEE3` |
| clear | `#DDE7EC` | `#52626B` | `#EDF2F4` |
| green | `#1F7A4D` | `#1A6641` | `#E1EEE6` |
| red | `#9B1B30` | `#8C182B` | `#F6E2E4` |
| violet | `#7B4FA0` | `#69428B` | `#EDE4F3` |
| blue | `#2D4F9E` | `#28468D` | `#E2E8F4` |
| aqua | `#7FC8D6` | `#236A78` | `#E2F2F5` |
| pink | `#E79DB0` | `#9C4560` | `#FBE7EC` |
| black | `#26211F` | `#1A1614` | `#EAE5E1` |

Motion, real values from the code, all inside
`prefers-reduced-motion: no-preference`, no library: page and card colour fade
350 ms; a card arrives 360 ms fade / 420 ms rise; bag count pop 360 ms;
photo-grow 380 ms `cubic-bezier(0.32, 0.72, 0, 1)`; fly to bag 400 to 600 ms
by distance; a card's colour line 500 ms (400 ms on the product page); the
light on a photo 900 ms on a card, 1 s on the product page, once.

## Where the code is

Branch `shop-look`, three commits on top of `shop-order` (`eac998a`):

- `846c1e0` Preview two looks for Shop All, the product page and the menu
- `8f3d4b7` Preview a third look for phones: each piece's colour and motion
- `01c6e96` Showpiece: the chosen colour and size read in ink on the piece's colour

`shop-look` was **not pushed** (no permission to push other branches), so it
is saved here as `showpiece-look.patch`. `shop-order` is on origin as its own
branch and is itself not approved for `main`.

Restore:

```
git fetch origin shop-order
git worktree add -b shop-look ../look origin/shop-order
cd ../look && git am ../naira-scroll-3790bf3e/docs/showpiece/showpiece-look.patch
```

Checked on 19 Dec 2026: the patch applied to `eac998a` gives tree
`5f830aa873dddae3e546e0768dbc81006505fab0`, the same tree as `shop-look`.

27 files, 2,560 lines added, 89 removed. New: `src/lib/look.ts`, `tone.ts`,
`showMotion.ts`, `swatch.ts`, `src/components/look/*` (`LookStyles`,
`ShowCard`, `ToneRail`, `OfferDock`, `OfferKey`, `TabBar`, `useScrollAway`,
`look.css`, `show.css`, `lookClasses.ts`), with tests. Changed: `JewelCard`,
`JewelFilterBar`, `MobileMenu`, `Navbar`, `nav/MegaMenu`, and the pages
`Jewellery`, `JewelleryCategory`, `JewelDetailNext`.

Also saved here, a separate and older item that still waits for a yes:
`similar-links-swatches.patch`, commit `a9c5124` "Link a design's other
colours on its product page", parent `331e49e` (on `main`). Never pushed.
Checked the same way: tree `529939680a53b7f502944574e9c32e8412872ac0`.

## The review page

Created as a private page for the owner: "Naira Showpiece look",
https://claude.ai/artifact/4EKNeWHFjYYAQ65tkv42tP

- Four phone clips (shop by colour, 21 s; swipe, add and the bar, 20 s; a
  piece opens out of its card, 11 s; the page takes the piece's colour, 12 s),
  stills of today next to Showpiece, the research behind each feature, six
  calls, two faults on today's shop, what was and was not checked.
- **Watched from 19 Dec 2026**, in the session that made it: a comment the
  owner sends to Claude on the page wakes that session. A plain comment does
  not, so the page asks for answers in chat. The session holds at most ten
  such watches; to free one I stopped watching the older "Product page
  preview" page (25 Nov), whose successor "Renewed product page" is still
  watched.
- Its source is `review-page/index.html`. The four clips and eleven images
  live in the page itself and stay there when the page is updated without
  them. To change it from a later session: read the page first, then publish
  the same file to that link.

## Six calls for the owner (with my advice)

1. **Add stays in the shop** (today Add opens the bag). Keep.
2. **One card per piece, colours as gems** (today each colour is its own
   card). Keep for now; if it goes live, watch add-to-bag on the 23 pieces
   that come in colours for two weeks. Easy to undo.
3. **A colour row under the title.** Keep. Nine colours show; Rose gold and
   Aqua have two pieces each and stay hidden under three. 11 pieces carry no
   metal or stone in the shop's data and appear only under All: Bold Dome
   Huggies, Quatrefoil Éclat Studs, Baguette Halo Drops, Torsade Huggies,
   Petite Square Huggies, Petite Bow Studs, Molten Panel Bangle, Prism Cluster
   Studs, Duo Link Necklace, Duo Link Bracelet, Roman Numeral Trio Ring.
   Adding a metal or stone to those listings in Shopify would file them (a
   Shopify write: only with the owner's word).
4. **Swipe the photos on a card.** Keep. 19 of the first 30 cards can be
   swiped.
5. **The first photo always matches the chosen colour.** Keep, and fix the
   mix-up on today's shop either way (below).
6. **How loud the colour is.** Buttons stay black. The tint can go deeper
   across the top of the product page and inside the bag if it still feels
   quiet.

## Two faults on today's live shop (reported, not fixed)

1. **The category row on Shop All never sticks.** `src/index.css` sets
   `overflow-x: hidden` on `html, body`, which makes the body the box a sticky
   row measures against. The product page already swaps this for
   `overflow-x: clip` (`html.nf-next`). Showpiece does the same for itself in
   `show.css`. The fix for today's shop is that same swap on the shop pages.
2. **A plain link can open the wrong colour's photo.** In
   `JewelDetailNext.tsx` the first photo follows the chosen colour only when
   the link or a tap picked one (`picked && ...`); a link with no `?colour=`
   shows the listing's own first photo while the first colour in stock is
   selected. Seen: Baguette Eternity Band shows Ruby with Amethyst selected;
   Baguette Tennis Bracelet shows Ruby with Crystal selected; Mesh Band Ring
   shows Gold with Silver selected. Cards on Shop All name the colour in
   their link, so the risk sits in shared links and search results.

## Checks on the final code (`01c6e96`), and results

- `npx vitest run --maxWorkers=2`: 1,429 of 1,430 pass. The one failure is the
  known `src/hooks/useReels.test.ts` "uses the signed urls when signing
  works"; this work does not touch `useReels`.
- `npx tsc --noEmit -p tsconfig.app.json`: clean. `eslint` on the changed
  files: clean.
- `npm run build`: 304 of 304 routes pre-rendered (`public/sitemap.xml`
  restored afterwards).
- Phone-size browser runs at 390 and 360 wide (Shop All, a category page, a
  colour page, the menu, the product page): no sideways scroll, no script
  errors; the sticky row goes away and comes back; back returns to the same
  place; with Reduce Motion nothing moves and everything works; a card's
  extra photos: 0 fetched before a swipe, 2 after.
- New card buttons are at least 44px.
- Chosen chip contrast (found unreadable while making the page, fixed in
  `01c6e96`): chosen text 14.47 to 15.45 : 1, the "Pre-order" note 5.82 to
  7.42 : 1, chip edge against ivory 5.47 to 8.39 : 1, across violet, green,
  red, gold and silver.
- Catalogue colour counts, 19 Dec 2026: 222 pieces. Gold 179, Silver 41, Rose
  gold 2, Pearl 19, Green 15, Red 10, Pink 8, Violet 12, Blue 6, Aqua 2,
  Black 4. 77 pieces sit under more than one colour. 23 have a colour option.
- Every run used a made-up bag (`kit/sp.cjs`). Nothing was written to
  Shopify; no checkout or WhatsApp link was opened.

**Not checked:** a real iPhone or Android phone; Instagram's and Facebook's
in-app browsers; any effect on sales.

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

Scripts for the phone-size browser checks and the recordings. They expect the
preview running at `http://127.0.0.1:8098`
(`npx vite --port 8098 --strictPort --host 127.0.0.1` in the `shop-look`
worktree), Playwright, and `ffmpeg` for the clips.

- `sp.cjs`: the guard every script uses. Cart calls are answered locally by a
  made-up cart (`gid://shopify/Cart/PREVIEW-ONLY-NOT-A-REAL-CART`); Fastrr,
  Shiprocket and reporting hosts are refused; Supabase is read-only.
- `phone2x.cjs`: recording at double sharpness. Playwright's recorder takes
  one pixel per CSS pixel and pads anything larger with grey, so the context
  is 780 by 1688 at scale 1, the page's viewport tag is rewritten to
  `width=390` (the layout stays 390 wide, drawn at twice the size), and
  Shopify image widths are doubled.
- `rec.cjs <shop|add|piece|colour>`: the four clips, with a dot where the
  screen is touched; writes 720 by 1558 H.264.
- `c2.cjs`, `c3.cjs`, `c4.cjs`: the phone-size runs listed above.
- `chips.cjs`: chosen-chip contrast. `tones.cjs`: catalogue colour counts.
- `stills.cjs`, `still-pdp.cjs`: the stills of today's shop and Showpiece.
- `pagecheck.cjs`, `clipcheck.cjs`: checks of the review page itself.

## One idea that needs the owner's word

Put Showpiece on the live site behind the hidden link (`?look=c`), so the
owner can try it on their own phone while shoppers keep today's shop. If they
say yes:

1. Rebase the three look commits onto current `origin/main`, without the shop
   order unless that is approved too.
2. Make `LookStyles` load its stylesheets on demand (today they are imported
   with `?inline`, so their text rides in the main bundle).
3. With the switch off, compare today's pages against live to confirm they
   are the same.
4. Push to `main`; the owner presses Publish in Lovable.

## Not built yet

A size sheet that slides up from the bottom (add a ring without leaving the
shop); the lower half of Shop All (its Shop by category block still has 9 to
10px text); the bag in the new look; a louder tint if the owner asks.

## Waiting on the owner

- Their answers to the six calls, and whether Showpiece has the wow they want.
- The hidden-link test above.
- Whether to fix the two faults on today's shop now.
- The shop order by top sellers (`shop-order`, `eac998a`) to `main`.
- The colour swatches between similar pieces (`a9c5124`).
- The name or a link for "nishirana".
- From earlier: their Fastrr test checkout of ₹4,000 or more for the free
  chain; optional offers of a prepaid write-up, a weekly Monday report on
  prepaid share and returns to origin, and a live check after they Publish.
