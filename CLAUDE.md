# Naira Flore — working notes

Read this first. It is the context a fresh session does not otherwise have.

## What this is

The **frontend** for nairaflore.com: a Lovable-generated Vite + React + TypeScript +
Tailwind + shadcn app. The **backend is Shopify** (store "Naira", permanent domain
`nc5eti-gp.myshopify.com`, currency INR, India). Supabase holds members, the Inner
Circle list and edge functions. High-end demi-fine jewellery, pieces at ₹24,000–44,000,
mostly mobile traffic from India.

Lovable commits to `main` automatically and often. Expect `main` to have moved
since you last looked — **always `git fetch` and rebase/merge before starting**.
Committing to GitHub is NOT deploying: the live site only updates when someone
presses **Publish** in Lovable.

**If the live site lacks commits that are on `main`, Lovable has probably
diverged.** When Lovable and `main` each have commits the other lacks, Lovable
stops pulling `main` and pushes its own edits to a `lovable-sync-<timestamp>`
branch, and Publish deploys Lovable's copy. Look for one whose commits `main`
lacks (`git log origin/main..origin/lovable-sync-…`), then merge it into
`main` with a real merge commit, never a squash, rebase or force-push.
Lovable then pulls `main` (Lovable docs, "Git sync"). On 25 Oct 2026 Lovable
was stuck at 812fb37 for four hours; merge 18e4993 fixed it.

## Hard constraints — do not re-litigate these

- **The Shopify store is on the Basic plan.** The Checkout Branding API
  (`checkoutBranding` / `checkoutBrandingUpsert`) is hard-blocked — verified live,
  it returns *"the shop must be on a Plus plan or a Development store plan"*.
  Shopify's hosted payment page cannot be restyled through the API. Style changes
  there are manual, via Admin → Settings → Checkout → Customize.
- **Checkout happens off our domain.** The shopper leaves for Shopify at the
  "Secure Checkout" button. Anything after that point we cannot instrument,
  style, or observe. Client-side analytics go blind there.
- Shopify bounces `/cart/c/<token>` to the primary domain, which this app serves —
  `src/pages/CartCheckoutRedirect.tsx` exists to catch that and is load-bearing.
- Shopify ALSO bounces its shop-scoped pages here: the "View your order" link in
  every order confirmation is `/<shop id>/orders/<token>/authenticate?key=…`
  (shop id 68096065698). These used to fall through to "Coming Soon" — paying
  customers, many of them COD, could not see their order. The `*` route is now
  `src/pages/CatchAll.tsx`, which sends any path whose first segment is a 6+
  digit number to `CHECKOUT_DOMAIN` unchanged (`src/lib/shopifyForward.ts`).
  Every other unknown path still renders Coming Soon. Verified with a FAKE token
  only — never probe with a real customer's order link.

## Design system

`docs/design-tokens.md` is authoritative; values live in `src/index.css` under
`NAIRA FLORE DESIGN TOKENS`. Three layers: primitive → semantic → component.

Two rules that get broken most often:
1. Never reintroduce a raw hex / `hsl()` / arbitrary `tracking-[...]` for a value
   that already has a token.
2. **Radius stays 0**, with ONE deliberate exception. Sharp corners are the
   brand, and the global `--radius` is `0px` — do not change it. The checkout
   button in the cart is the exception, at `--nf-checkout-radius: 10px`: it is a
   soft tappable target rather than an editorial edge, and it already carries
   round payment marks. The exception is a component token so it stays visible
   and lives in one place. Do not add a second exception without being asked.

The cart is now fully tokenised (`CartDrawer.tsx`, `cart/CartExtras.tsx`,
`cart/OfferProgress.tsx`). The teal `hsl(186 35% 28%)` that used to carry the CTA
and every price is gone; Secure Checkout leads in `--nf-accent-strong`, the same
brand gold as Add to Cart on the product page, so one colour runs from choosing a
piece to paying for it. Do not reintroduce a second accent here.

**Never nest interactive content inside a link.** `JewelCard.tsx` had the
wishlist `<button>` inside the card's `<a>` — invalid HTML, and on a phone the
tap landed in the anchor's activation path as well as the button's, so it took a
`preventDefault` to stop the card navigating and the card still played its
`active:scale` press as though the tile had been tapped. The heart is now a
SIBLING of the link inside a shared `relative` wrapper; `JewelCard.test.tsx`
asserts `a button` and `a a` are both empty. `/jewellery` carries 96% of the
site's rage clicks and 63% of its dead clicks, so an ambiguous control on this
card is expensive.

Known debt, same shape as the cart's old teal: `WishlistDrawer.tsx` still uses
`hsl(186 35% 28%)` on its CTA and prices (lines ~50 and ~88). Off-palette, and
it is the panel the heart opens.

**The PDP's first screen is budgeted for the Instagram in-app browser** — half of
all sessions, ~640px of visible page on a 360px Android; measured 21–24 Sep,
76% of product-page visits saw no second page. The routed page is
`JewelDetailNext.tsx`: rating, name, price, the badges, the sold strip, then the
buy-more offer (`jewellery/PdpOfferLadder.tsx`, the owner's ask of 2 Nov 2026:
every rung side by side, each priced for this piece by `pieceAtRung`, "Applied
in your bag · no code" on the panel's top rule, and a line from
`pdpOfferStatus` under it once the bag holds a piece; at a rung the bag
already has, that line names the rate and leaves the price to the rung's
column, because "adding this costs ₹840" under "₹839 each" read as an error),
then the choices and Add
to cart. Since 25 Nov 2026 it carries two rungs, Buy 2 (10%) and Buy 3 (20%):
the owner took Buy 4 (30%) away that day.
It wears the owner's redesign of that day: one equal column per rung
(`RUNG_GRID_COLS`, never a fixed count) between gold hairlines, the rate
largest in Cormorant (lining figures), the piece's price and "each" under it,
"Buy 3" as the 11px label beside the rate; the bag's rung takes the rate in
gold and a 2px gold rule (at most 108px wide) under its column, a rung
climbed past steps back. Nothing in it is under 11px. The panel is held to
two rows, 56px, both rows pinned to fixed heights: Prism Rivière (its badges
wrap to two lines) keeps Add to cart fully on the first screen of a 390x844
phone with 3px to spare (bottom at 841px, measured with three columns); a
three-row version (label over rate, 70px) would push it off. Two columns hold
the label, the rate and "off" on one line down to 280px, so there is one
layout at every width (three columns had to stack below 310px and drop "off"
below 350px). The phone's buy bar shows whenever Add to
cart is not fully on screen, but never over the price, nor over the offer's
rungs while they are fully on screen (it covered the per-piece prices on a
360x780 phone). "The rungs" is the panel's `ul`, so anything that marks a
rung stays inside it: the reached rung's rule sits in a 3px foot of its own
column, taken from the panel's bottom padding. Drawn on the panel's foot, 8px
under the list, it was under the bar on a 390x844 phone with two pieces in
the bag (list to 775px, bar from 779px). `PdpBuyFacts.tsx` (the old one-line ladder
and the delivery + COD line) is used only by the unrouted `JewelDetail.tsx`. The PDP says only "COD available" — the owner's call. The fee is
stated in the BAG instead, as its own line in rupees ("COD fee · none if paid
online"): Fastrr adds 5% of the post-discount total to COD orders (verified on
live orders) and books it as shipping. The rate lives in `src/lib/payment.ts`
with a literal test — change it there if the checkout setting changes.

Known debt: `JewelTrustStrip.tsx` shows "Last 24 hours: N pieces sold", where N
is a hash of the product handle, not a sales figure.

**The 3D Naira box** (`components/NairaBoxShowcase.tsx` → `NairaBox3D.tsx`, scene
in `lib/nairaBox/`) sits on its own packshot band (`--nf-surface-raised`) just
above BOTH footers — the full one and the compact one every product page uses —
like the bag on bluorng.com, with the brand line under it. The band is a
`data-quiet-zone`: `useQuietZone` hides the reel bubble while it is on screen,
because the bubble sat over the copy on every PDP. It is the closed box from the real packaging (sleeve, lighter rim, drawer
front and pull tab, lid print from the logo with the flower as the I), turns
at the Bluorng bag's pace, ~35 s a turn (owner's brief after a 4 s turn was sent back; pinned in `config.test.ts`), hovers, spins on
drag. It turns a FULL 360 uninterrupted: an automatic reveal every 9 s pulled
it back to the front before it could finish a turn, and the owner asked for the
opening to be the shopper's. A TAP on the box (or Enter/Space) brings it round
to face the viewer, the drawer slides out and the homepage's solitaire render
(`ring-cut-34.webp`, `RING_SIZE` 0.78 after the owner asked for it smaller)
rises from a velvet cushion and stays, glinting, until the next tap; then it
sinks, the drawer closes and the turn resumes. A tap is under `TAP_PX`/`TAP_MS`
in `config.ts`; anything longer is a drag. "Tap to open" shows under the box
until the first open. `config.test.ts` fails if a timer starts a reveal again.
The ring is hidden by two clipping planes updated per frame — the cushion's slot
and the sleeve's front opening — never by fading: a fade left a ghost of the
ring over the lid while the drawer slid home. The drawer body is drawn only
while it is out; shut, its walls showed through near edge-on sides. Reduced
motion gets a still box, but a tap still opens it — it only runs when asked
for. Dragging an open box closes it. The copy says
"18K gold tone & rhodium plated", the listings' own words: "18K gold" alone would
claim gold content, and materials are left out because some pieces are copper
alloy. three.js (~146 KB gzip) must only arrive via the dynamic import in
NairaBox3D — the test fails on any other static import. The sleeve is ONE
extruded mesh and the drawer front sits in the rim's plane under a
polygonOffset rim: every version built from butted panels or with a recessed
front flickered as dotted lines mid-turn. Keep the camera's near/far tight
(1–15); at 0.1–30 inner faces bled through.

**The header wordmark** (`components/NairaWordmark.tsx`, data and scene in
`lib/nairaFlower/`) is NAIRA as vector letters traced from the brand deck's
2710px artwork (`wordmark.ts`), in `--nf-sage`. It replaced a 105x24 bitmap
that was blurred on every phone. The I is rebuilt as a plain letter (the
deck's top serif, mirrored for the bottom) and the flower that stands as the
I is drawn on top from the stand-alone deck flower (`outline.ts`) — the same
drawing, fitted to the deck's I-flower at 97.9% overlap. That flower is flat
blush SVG from the first paint; after `load` + idle three.js arrives, a blush
enamel copy lands face-on exactly over it (checked in the browser: same box
to a pixel, the bevel adds a one-pixel rim) and the two cross-fade. It turns
on the I's STEM, not its own centre, so it circles the letter; edge-on it
lines up with the stem and briefly becomes the I. It turns steadily, one revolution every 10 s — the owner's number, pinned
as a literal in `config.test.ts`. It no longer follows the box's constant.
History: a rest-and-quick-turn (3 s face-on, 1.6 s turn) was sent back for
the box's 35 s pace, then ~27 s (30% quicker), then 10 s. Reduced
motion and Data Saver keep the flat flower and never download three.js. The
canvas is wider than the flower on purpose (`HALF_WIDTH`): the low leaf
swings 0.42 flower-heights out from the stem. Face-on, a frontal key light
mirrored off the flat face and read as cream — the key sits high and to the
side on purpose. Both footers draw this wordmark flat (`still`, no three.js),
whitened by a CSS filter; the hero still uses the old bitmap logo.

**The header bar was made 20% taller** at the owner's ask, with the wordmark
20% wider: `--navbar-h` 77 / 86 / 96px (phone / md / lg), wordmark 96–168px.
Pages clear the fixed header with HARD-CODED top padding (`pt-[..px]`, sticky
`top-[..px]`, `calc(100dvh - ..px)` heroes, `scrollMarginTop`) on ~25 files,
so every one moved by the bar's growth per breakpoint (+13 / +14 / +16).
`Header.test.ts` reads the bar's heights from `Header.tsx` and fails any
page whose `pt`/`md:pt`/`lg:pt` offset falls more than 8px under it — change
the bar and that test tells you which pages to move. Below `lg`, Search sits
on the LEFT beside the menu: with four icons on the right the wordmark sat
off-centre and ran into the search icon at 360px. From 1024–1279px the nav
links are 20px apart (34px from `xl`) so CUSTOMISE clears the wordmark. The
PDP first-screen budget took the 13px: at 360x640 the delivery + COD line
now ends at 636px — 4px spare. Nothing more fits above it.

Decorative fixed overlays must stay BELOW `z-50`. `wow/ScrollBloom.tsx` sat at
`z-[8000]` on the right edge and painted straight through the open cart drawer on
desktop; it is now `z-30`.

## Measurement stack

See `docs/measurement-playbook.md` for the full picture. The essentials:

- **Meta Pixel** (`1232524215695667`) fires from `src/lib/pixel.ts`, mirrored
  server-side by `supabase/functions/meta-capi/index.ts`. Both copies share an
  `event_id` so Meta dedupes them.
- **Microsoft Clarity** (`yizcbmxyht`), snippet in `index.html`.
- **They never exchange data.** There is no integration between Clarity and Meta
  and nothing flows in either direction. What links them is a shared identifier:
  `naira_vid` (a first-party cookie) is sent to Meta as `external_id` AND set as
  Clarity's `meta_vid` tag. That is a manual join key for investigation, not an
  integration. Do not tell anyone Clarity feeds the pixel.
- **Both only report from the real shop.** `window.__nairaProd` in `index.html`
  is an explicit hostname allowlist (`nairaflore.com` / `www.nairaflore.com`);
  off it, the Clarity tag is never inserted and fbevents.js is never fetched.
  Neither was gated before, so every localhost run and Lovable preview reported
  into the live project and the live pixel — 40% of one day's Clarity sessions
  were our own machines, and those sessions also fired PageView and ViewContent
  into Meta, where they cannot be told apart from shoppers and are optimised
  against. Both STUBS stay defined either way: `src/lib/clarity.ts` queues tags
  until `window.clarity` exists, and app code calls `fbq()` directly. Do not
  loosen the allowlist to a substring match — a preview host can carry the name.
- Clarity's `totalSessionCount` already excludes what it classifies as bots
  (`totalBotSessionCount` is separate and has been running ~4x the real count).
  It does NOT exclude our own dev traffic; that is what the gate above is for.
- Match keys (`em`, `ph`) are SHA-256'd **in the browser** and gated on
  `profile.ad_matching_consent`. Raw values never reach Meta or our own function.
  Do not widen that gate without the owner's explicit say-so — in particular the
  Inner Circle checkout email was given for a newsletter, not for ad matching.

## Discounts — two rules that cost money if broken

`src/lib/promo.ts` resolves the ONE discount an order gets. The bag's total and
the total Fastrr charges both come from it, so a rate or code that drifts from
Shopify quotes a total the shopper is never charged.

1. **Fastrr ignores Shopify AUTOMATIC discounts.** Verified live: an active
   "2 or more, 10% off" automatic discount left a two-item bag at
   totalPrice 2398.00, totalDiscount 0.00, empty discountDetail. Every offer
   must therefore be a discount CODE.
2. **Fastrr carries exactly ONE coupon.** `buyDirect` reduces `couponCode` to a
   single value. Joining two with a comma is worse than sending one — it read
   "BUY2,NAIRA10" as a single unknown code and applied NEITHER. So the resolver
   returns one code, never a pair, and nothing stacks.

The ladder is two rungs since 25 Nov 2026, the owner's ask ("Remove buy 4
offer", then "Buy 3 keep 20% not 15.... so only buy 2 and 3 remain! 10 and 20%
offer shown as extra discount on current discount"): `BUY2` (10%, min qty 2)
and `BUY3` (20%, min qty 3, which is "3 or more": four or five pieces take 20%
too). Both are PRODUCT class scoped to the hidden auto-updating collection
`discount-scope-all` — do not delete it or both stop working. Earlier ladders,
for reading old notes: 10 / 20 / 30% at 2 / 3 / 4 pieces from 9 Nov 2026 (Buy 2
came back in a Lovable commit), 20 / 30% at 3 / 4 from 7 Nov, 10 / 20% at 2 / 3
from 3 Nov, 20 / 30% on 2-3 Nov, 15 / 25% from 25 Oct. (A 15% Buy 3 sat on
`main` for an hour on 25 Nov, commit `c18a5c8b`, and was live for about half
an hour of it; Shopify charged 20% throughout.)

**The offer is stated as EXTRA wherever it is stated**, also the owner's ask
of 25 Nov 2026: "Buy 2 · extra 10% off" in the bag's strip, "Extra 10% off" in
the product page's panel, "BUY 2 GET EXTRA 10% OFF" on the header strip, "Up
to extra 20% off when you buy more" under the home headline, and "includes
extra 10% off 2 pieces" in the bag's saving line. It is true to the sums: the
offer comes off the price a piece already sells at, on top of its saving on
MRP. Sentences about what a piece does to the bag ("A third piece takes 20%
off your bag") keep their own words.

`BUY4` (30%, min qty 4, `gid://shopify/DiscountCodeNode/1846163964066`) is
gone from the site. It is out of `QUANTITY_OFFERS` and `PROMO_DISCOUNTS`, so
nothing offers or shows a four-piece step, a four-piece bag is handed BUY3,
and a typed BUY4 (or one left in storage) is worth nothing and is never
handed to Fastrr; at checkout the bag replaces whatever code a Shopify cart
still carries with the one it resolves.

**BUY4 is switched off in Shopify** (11 Dec 2026, the owner's "Swituc off
30%"): it reads EXPIRED, so it can no longer be typed into the checkout's own
coupon field either. Active codes after that: BUY2 10% (2 or more), BUY3 20%
(3 or more), NAIRA10 10% and FRIENDSANDFAMILY 20%.

## The free Toggle Link Chain (from 11 Dec 2026)

One free Toggle Link Chain (worth ₹999) with every order whose pieces come
to ₹4,000 or more AFTER the bag's one discount, shipping and the gift left
out (the owner: "Make it for 4000 and above"). `src/lib/giftOffer.ts` holds
the line (`CHAIN_GIFT`) and the rule (`orderEarnsChain`).

It reaches the order the way BUY2/BUY3 do, through the Fastrr hand-off, but
as a PRODUCT, not a coupon (Fastrr carries one coupon; a second would knock
out BUY3). Shopify holds a listing of its own, "Toggle Link Chain — Free
Gift" (`toggle-link-chain-free-gift`, variant `51190855237794`, SKU
`YF5143-GIFT`): ₹0, compare-at ₹999, in NO sales channel, tagged
`free-gift` and `not-for-sale`, selling past zero (CONTINUE). When the order
earns it, `startFastrrCheckout` adds that variant as one more line, at most
once, and notes `free_gift: Toggle Link Chain` on the order. Fastrr prices
every line from Shopify, so the line is ₹0 and the coupon still applies to
the rest. The bag shows it as a free line (`data-gift-line`) and stops
suggesting the paid chain.

Stock: 20 chains were moved from the Toggle Link Chain listing (86 → 66) to
the gift listing (0 → 20) on 11 Dec 2026, so a gift is never counted twice.
A negative count on the gift listing means move more chains across in
Shopify, or end the offer. Not covered: the Shopify-checkout fallback (when
Fastrr fails to start) has no gift line; Fastrr's own 5% prepaid discount
can take a ₹4,000 order a little under after the gift is added.

`NAIRA10` (10%) is LIVE again. It was retired, then brought back because two
thirds of orders are a single piece, which the ladder gives nothing — before it
came back, the most common order carried no discount at all. Despite its old
title it was never restricted to first orders: verified live, `allCustomers:
true`, `appliesOncePerCustomer: false`, no usage limit, no minimum, so the bag
can offer it to anyone without quoting a discount the checkout would reject.

NAIRA10 is typed; the rungs are earned, and the resolver returns the richer of
the two. On an exact TIE the rung wins, unless the typed code is that rung's
own code (BUY2 typed into a two-piece bag stays named as typed). NAIRA10
(10%) wins on one piece, TIES the two-piece rung (the bag hands Fastrr BUY2)
and loses to BUY3 (20%) from three. A rung's code typed by hand counts only
at the rung's own minimum, as Shopify holds it (BUY3 in a two-piece bag is
worth nothing; that bag keeps BUY2). Verified in the browser at these rates
(before 25 Oct): 2 pieces = BUY2 -₹430 on ₹4,298; 3 pieces = BUY3 -₹1,349 on
₹6,747, total ₹5,548 with shipping. NAIRA10 is NOT
auto-applied: a shopper has to type it. The announcement
strip used to carry it, but the owner asked for the code to come off the
header: `AnnouncementBar.tsx` now leads with the buy-more offer ("BUY 2 GET
EXTRA 10% OFF · BUY 3 GET EXTRA 20% OFF", read from `QUANTITY_OFFERS`), then the
sale, free-shipping and limited-batch lines, and
`AnnouncementBar.test.tsx` fails if NAIRA10 comes back. The run's duration
grows with its length so it keeps its old pace. Do not put it back on the strip unprompted. Deciding to auto-apply it,
or to show it somewhere else, is a margin call for the owner, not a code
change to make unprompted.

`FRIENDSANDFAMILY` (20%) TIES the top rung (BUY3, 20%) from three pieces on,
and beats the two-piece rung (BUY2, 10%). In Shopify it covers only the
jewellery collections (shop-all, necklaces, earrings, bracelets, rings: 175
of 194 products, read 2 Nov 2026), while BUY2 and BUY3 cover every product
(`discount-scope-all`). So on the tie the bag hands Fastrr BUY3, never
FRIENDSANDFAMILY: an outfit in the bag would otherwise be charged full price
against a bag quoting 20% off it. On one or two pieces the typed 20% is the
richer discount, so the bag hands Fastrr FRIENDSANDFAMILY, and an outfit
among those pieces is NOT discounted by Shopify while the bag quotes 20% off
it. Anyone handing that code out should know it adds nothing from the third
piece on. Each time the ladder moves, re-check this code against it.

3. **The rates live in two places and must be changed together.** `QUANTITY_OFFERS`
   in `promo.ts` and the Shopify codes. `OfferProgress.test.tsx` and
   `promoQuantity.test.ts` assert the percentages as literals on purpose (so
   do the bag, strip, home line and product page tests), so a one-sided
   change fails the suite instead of silently quoting a discount the
   checkout will not honour. Which side moves first depends on the
   direction: a rate that goes DOWN or a rung that is removed goes live on
   the site first; a rate that goes UP or a new rung is made in Shopify
   first.

The ladder is applied by the bag, never typed. The live bag
(`CartDrawerNext.tsx`) draws it with `cart/BagOffer.tsx`: the rungs as words
("Buy 2 · extra 10% off", "Buy 3 · extra 20% off") over one 2px line with a
small diamond per rung, the rung the bag sits on in gold. Each stop sits in
the middle of its own share of the line (`rungPosition`: 1/4 and 3/4 with two
rungs; it was 1/6, 1/2, 5/6 with three), one column per rung
(`RUNG_GRID_COLS`, never a fixed count); placed by piece count, two
neighbouring labels met at 280px. The fill (`quantityOfferProgress`) is an
eighth at one piece, a quarter at two (the Buy 2 stop) and full at three, the
top rung. With one piece nothing is off, and the suggestion under the lines
says what the second piece does ("A second piece takes 10% off your bag",
`nextPieceLine`); from three pieces the bag suggests no further piece
(`bagAddOns` stops at the top rung), and a bag of five still reads "3 of 3
pieces" to a screen reader. `cart/OfferProgress.tsx` and `cart/LadderBand.tsx`
serve only the old `CartDrawer.tsx`; both use the same geometry.
`bagTopRung.test.tsx` (it was `bagBuy4.test.tsx`) pins the bag at two to five
pieces, to the rupee.

## The Showpiece look (the shop since 23 Dec 2026)

The owner chose it from a review page and said "Ship this live" on 23 Dec
2026. It is a look laid over the same shop: which piece, price, discount,
order line or event is worked out did not change (`src/contexts/*`,
`shopify.ts`, `promo.ts`, `pixel.ts`, `index.html` and `main.tsx` were not
touched). It replaces what the other sections say about how the shop pages,
the card, the product page, the bag and the menu LOOK; their mechanics hold.

- **One switch, `src/lib/look.ts`.** `LIVE` is the look every shopper sees,
  now "c". `?look=now` shows the former shop for that visit, to compare.
  Going back for everyone is that one word. "a" and "b" were shown before it
  and not chosen. Every place that differs asks `useLook()`. Once the owner is
  settled, c becomes the page itself, and the other looks and the switch go.
  Tests of the card and the bag run in both looks: `vi.mock("@/lib/look")`
  with a hoisted value, as in `cart/bagSheet.test.tsx`.
- **Its files are `src/components/look/`.** `look.css` (the serif, the type,
  the offer colours), `show.css` (Showpiece) and `gem.css` (the colour marks),
  every rule under `html[data-look]`. `LookStyles` writes them into every
  page, so a pre-built page is in the look from its first paint.
- **Colour means something.** Gold is a saving on a price, sage is buying more
  (`--lk-more*`), blush is the gift (`--lk-gift*`), and a piece's page and card
  take the piece's own colour (`lib/tone.ts`, read from its options, name and
  tags, never guessed from a photo). The words are colours, never gemstones:
  "Green", not "Emerald". The stones are cubic zirconia.
- **A colour's mark is a photograph, never a drawing**, and ONE stone fills it
  edge to edge: no prong, no gap, no weave (the owner, 23 Dec 2026: real
  images of stones in their real colours, nothing that looks AI). `lib/stoneCrops.ts` holds the square to cut from a
  piece's own photo, `public/look/stones/` one general swatch per colour (gold
  and silver are the polished face of the same ring in each metal),
  `lib/stonePhoto.ts` picks between them, `Gem` draws it. A new piece whose
  photo has no square simply gets its colour's general swatch.
- **The card (`ShowCard`, drawn by `JewelCard`)** is one per piece: its colours
  are marks under the price, and a tap changes the photo, the price and what
  Add takes. A one-colour piece swipes to its next two photos. On Shop All and
  the category pages Add does NOT open the bag: the photo flies to the header's
  bag and the offer bar at the foot (`OfferDock`) says what the bag has earned.
  A page without that bar (home, Gifting, the edits) opens the bag, as before.
- **Shop All** adds the row of colours (`ToneRail`, `?tone=green` in the link),
  marks three pieces "Bestseller" rather than ten, and leaves out the "Most
  loved" row, whose pieces are already its first cards.
- **The product page**: the first photo is always the colour chosen, colours
  are chosen by their marks, and the offer is a row of stones (`ShowOffer`,
  `ShowStack`) in place of `PdpOfferTracker`'s panel.
- **The bag**: the same row of stones filled with the pieces in it, the free
  chain as a thing with a photograph, up to three pieces that go with the bag
  (`lib/showBag` `bagSuggestions`; the live `bagAddOns` is unchanged), and the
  total inside the Checkout button. Nothing new is priced: every rupee is
  still `promo.ts` and `giftOffer.ts`.
- **The page a shopper lands on stands still** (`lib/showMotion` `isLanding`,
  `useStill`, `data-still`). Every page is pre-built, and the app draws it
  again a second or two later: anything with an entrance left the screen at
  that moment and came back. Movement begins with the shopper: cards further
  down arrive as they are reached, and the first press ends the landing. Give
  any new entrance the same treatment, and film it on a build, not in `dev`.
- **A saved shop page carries its own first cards** (`lib/savedShop`,
  `<script id="nf-shop">`, written by the build alone). The app knew only the
  21 bundled pieces until Shopify answered, so Shop All showed right, wrong,
  right in its first three seconds (layout shift 0.25). It now opens on the
  cards, order and counts it was saved with, and Shopify's answer replaces
  them. `savedShopPage.test.tsx` holds the app's first drawing to the saved
  page, card for card. A new figure on those pages that waits for `isLive`
  must be saved too, or it will blink.

## The product page and the bag since 25 Nov 2026 (the "renewed" version)

The owner approved it from a preview on 25 Nov 2026 ("Push it live") and it was
merged into `main` that day. The Showpiece look (above) has been laid over it
since 23 Dec 2026. It replaces what the sections below say about how
the bag and the product page LOOK. What they say about discounts, variants,
pairings, the one-PDP rule and measurement still holds: none of that code
changed (`src/contexts/*`, `shopify.ts`, `promo.ts`, `pixel.ts`, `index.html`,
`main.tsx` and the configs were not touched).

- **Two style layers, both scoped, both inlined.** `src/components/clean/`
  (classes `nc-*`, tokens `--nc-*`, root `.nf-clean`) is the plain system: one
  face (Jost), six colours, one hairline, square corners, no shadows, gold
  never a button's fill. `src/components/pdp/renew.css` (classes `rn-*`, root
  `.nf-clean.rn-page`) is the renewed layer on top. Each is a `?inline`
  stylesheet drawn by a component (`CleanStyles`, `PdpStyles`, `RenewStyles`),
  so the pre-built page carries it and no other page is touched.
  `cleanCss.test.ts` and `pdp/renew.test.ts` pin the scope, the palette and
  the motion; put new rules inside those scopes.
- **The page** (`JewelDetailNext.tsx`), top to bottom: the photos ("Popular"
  where `bestsellerHandles` earns it, which is units sold, `SALES_SCORES`,
  the same set the listing marks "Bestseller"; "Video" to
  the piece's reel slide; on a short screen the frame gives up height,
  `.rn-frame`, so the name, the price and a buy button share the first
  screen), the rating and clients (`lib/trust.ts`), the name, the price, one
  sentence (`ledeOf`, or `setLede` for a piece sold as a set), ticked benefits
  (`PdpAssurances`), the choices, Buy now and Add to bag with the price in it,
  the stock and delivery line (a pincode checked before gets its own date),
  `PdpTrust`, `PdpOfferTracker`, four dropdowns, `PdpBundle`, then the
  reviews (`pdp/PdpReviews`), press, reels and "more", each drawn only once
  the shopper is near it (`pdp/NearView`; the pre-built page gets them all).
- **Every rupee is promo.ts's.** `pdp/renew.ts` only words it (`offerLine`,
  `bundleEffect`, `nextPieceLine`). Never price anything in a component.
- **A piece already in the bag is not sold twice.** `inBag` (`cartKeyOf`) turns
  the filled button into "View bag" and stops the bundle adding the piece
  again. The bundle once did add it twice; `renewParts.test.tsx` pins it.
- **Say no more than the shop can show.** Cash on delivery is "on most
  pincodes" (`lib/serviceability` refuses it in some regions, and the checker's
  product-page look gives no reason for a refusal). Returns are "7-day returns
  · On eligible pieces" and the bag's link reads "7-day returns policy": the
  published policy covers a piece that arrives faulty. Not carried over from
  the old page because nothing backs them, and not to be brought back
  unprompted: "N pieces sold in the last 48 hours" (`lib/dailySold`), "4.9 ·
  50 reviews", the "someone just bought" pop-up, "sitewide sale live today"
  in the bag, "keeps its colour for a lifetime".
- **The bag** (`CartDrawerNext.tsx`): `cart/BagOffer` (the rungs as words over
  a 2px line with a stop at each step), the lines (`cart/BagLine`: where the
  catalogue has a compare-at price, that MRP is struck and the percent is the
  whole saving against it, the offer included), one suggestion pinned to the
  list's foot (`cart/BagAddOn`, from `bagAddOns`), then Total with "incl. 3%
  GST" beside its name, one saving line, the delivery line, `cart/BagTrust`,
  Checkout and the returns link. The mechanics described under "The bag"
  below (`cartPricing`, `addOnEffect`, `bagAddOns`, `followOut`) are unchanged.
- **The film grain is not drawn over the product page** on a laptop
  (`renew.css` hides `.film-grain` while `html.nf-next` is set, the class only
  this page sets): it turned the ivory ground grey.
- **Where the rest is.** The preview the owner approved from, the three
  reviews (designer, copy, conversion), the speed measurements and the
  questions still open for the owner are in `docs/pdp-renew/` on the branch
  `claude/install-mem-skill-jsd971` (`OWNER-QUESTIONS.md` first).

## The bag (`CartDrawerNext.tsx`)

*How it looked until 25 Nov 2026 is described here; what is live now is in
the section above. The pricing and add-on mechanics below still apply.*

The live bag; `App.tsx` lazy-loads it and `CartDrawer.tsx` is kept so the switch
back is one line. Since 16 Oct it is the bag of the "Naira Bag CRO Plan": the
ladder sits on top (`SimpleLadder`), each line shows its price after the
rung with the old one struck (`lib/cartPricing.ts` spreads the bag's one
rounded total over the lines; "each", on a line of two or more, is one piece
at the rate rounded on its own, the product page's `pieceAtRung` figure and
Shopify's per-piece price, never the line's share divided, which read ₹1 over
whenever the bag's leftover rupee landed on that line), one add-on carries its
exact effect ("Adds ₹360 · saves ₹1,139" for a ₹1,499 piece as the third beside ₹2,399 + ₹1,799, `addOnEffect`: the checkout's resolver
and rounding, so the total moves by exactly that; beside one piece it adds its full price, as two pieces earn no rung), the gift box is one line that lifts open above itself on a tap,
and Checkout has payment, returns, plating and "Next: a quick OTP…" under it.

- Above Checkout sits the trust block (`cart/BagTrust.tsx`, the owner's ask
  of 16 Nov 2026; they chose it over a row of payment tiles): "Rated 4.5/5 · Trusted by 5,000+
  clients" between hairlines, then one line, "Visa Mastercard Cards · Cash on
  delivery". Nothing in it is pressable; the Checkout button keeps its GPay,
  PhonePe and Paytm discs. The figures live in `lib/trust.ts`: 5,000 is
  clients served (most of them at exhibitions), not ratings, so the line never
  says "rated by 5,000". Fastrr charged no COD fee on 16 Nov 2026 (six COD
  orders at list price, ₹0 shipping), so the line names no fee;
  `lib/payment.ts` still says 5% and nothing reads it.
- From 16 Nov to 25 Nov 2026 the live bag drew no add-on row (Project Shades'
  simpler bag). Since 25 Nov 2026 it draws one again, `cart/BagAddOn`, pinned
  to the foot of the list; `addOnEffect` prices it and `bagAddOns` picks it.
- The add-on comes from `bagAddOns` (`src/lib/pairings.ts`) and only ever from
  `DEEP_STOCK`, the 31 non-ring pieces Shopify held 20 or more of on 18 Oct, so
  a one-tap add never meets a piece about to sell out. Re-check the list when
  stock moves: the public Storefront token cannot read stock levels (it lacks
  `unauthenticated_read_product_inventory`), so the list cannot be live yet.
  Never a ring (it needs a size), never a piece tagged `pre-order` (the KAVNAR
  Edition One pieces), nothing once the bag holds four (the top rung since
  7 Nov 2026; it was three).
- Each line in the bag, and the add-on and best-seller cards, link to the
  piece's page through `followOut`, so the bag closes on the way and back works.

## Product links (`src/lib/pairings.ts`)

One network decides every "what goes with this" on the site: the product
page's "Complete the look" (one-tap Add) and "More …" rows, and the bag's
add-on. Pieces join three ways, strongest first:

- the same set: `LINES`, read from names (and the Pearl tag): Nocturne, Duo
  Link, Lumière, Whisper, Verdant/emerald, Prism, Rivière, Marquise, Torsade,
  Baguette, Pearl, Blush, Droplet, Baroque, Molten, Mesh. A shared set adds 15 to
  `matchScore`, more than one step of `FIT`, so a piece's own set comes before
  the hoops ("Complete the set" heads the row when two of its three are the
  set). Motifs (heart, star, halo, dome, pear, bow, bloom, link, pavé…) add 5.
- the same look: `FIT` between kinds (hoops and huggies a kind of their own),
  hoops first; Woven Gold Hoops, in every multi-piece website order since
  September, outranks a metal match.
- the same style: `styleOf` (tennis, cuff, bangle, studs, huggies, band…) for
  "More …", with the set and metal.

A new piece named "… Nocturne …" joins its set with no code change. A one-tap
Add never takes a pre-order piece, and a ring sized to the finger gets "Choose
size" (its own page) instead of a silent US 6; open-back rings
(`isAdjustableRing`) fit US 6–8 and are added. `shopify/harness/pdplinks.mjs`
on the harness branch opens every product page and checks each link.
- Clarity events, via `clarityEvent()`: bag_opened, bag_closed, bag_pair_shown,
  bag_pair_added, bag_gift_opened, bag_promo_opened, bag_empty_added,
  bag_checkout_tapped. Count Checkout taps per bag opened, not per bag-add: an
  add-on also fires AddToCart.
- End to end: `shopify/harness/bagflow.mjs <base>` on the
  `claude/install-mem-skill-jsd971` branch drives a whole phone visit against a
  served build, with stand-ins for Shiprocket and Clarity so neither is reached.

## Variants (`src/lib/variants.ts`)

Shopify sells some pieces more than one way: a metal (Silk Mesh Cuff; Triple
Coil Wrap Bangle, ₹1,899 gold and ₹1,799 silver), a stone (Baguette Huggies,
Baguette Tennis Bracelet), a size (Golden Duet Ring), a metal and a size
(Tubogas Dome Ring and the other Edition Two rings), a stone and a size
(Baguette Eternity Band), a month (Birthstone Heart Necklace). Until 18 Oct the
site read only a product's first variant: a second colour could not be chosen
or added, two colours of one piece merged into one bag line, a ring's size went
to Shopify as a note on its size-6 variant, and silver showed the gold price.

- `fromShopify` and `mergeLive` lead with the first buyable variant's price and
  id, and carry `variants` and `options` only for a piece with a real choice,
  which keeps the first-paint snapshot lean.
- The PDP has one picker per option: swatches for metals and stones, a list
  past six values (the months), "Pre-order" on a value that cannot be bought
  with the other choices. The price is the variant's, and its photo leads the
  gallery once picked. A sold-out variant is reserved on WhatsApp by name.
- A bag line is a variant. `cartKeyOf` (`src/lib/cartLines.ts`) keys lines by
  piece, size note and variant, and the line reads "Metal: Silver · Size: 7".
- Every one-tap Add (listing cards, "Complete the look", the bag's add-on,
  reels) asks `choiceNeeded` first: a piece sold in sizes, a ring sized to the
  finger, or a birthstone goes to its page ("Choose size", "Choose month"). A
  metal or stone is added as `oneTapVariant` picks it: the anchor's own metal or
  stone when there is one, else the first buyable, and the card shows which.
- A ring Shopify does not sell in sizes keeps the US size list and sends the
  size as the line's `Size` attribute, whatever its metal (Star Point Band).
- `shopify/harness/variantflow.mjs <base>` on the harness branch checks all of
  it on a phone against a served build, reading Shopify's own cart back.

## Verification expected before any push

```
npx vitest run                          # currently 1,215 tests; one fails on main and always has: src/hooks/useReels.test.ts
npx tsc --noEmit -p tsconfig.app.json
npx vite build
```

Pre-existing lint warning in `CartContext.tsx` (react-refresh) — baseline, not yours.

For anything touching `index.html` or runtime browser behaviour, unit tests are not
enough: build, serve `dist/` (`python3 -m http.server 4173 --bind 127.0.0.1` — note
`vite preview` fails in this container on IPv6), and drive it with Playwright
(`executablePath: '/opt/pw-browsers/chromium'`). That is how the pixel and Clarity
work was actually confirmed.

## Reel media in Supabase storage

Storage serves back whatever content type it was given at upload and there is no
way to edit it in place — the bytes have to be written again at the same path.
Both seeded reels (`seed/reel-1.mp4`, `seed/reel-2.mp4`) were stored as
`application/octet-stream`, which iOS Safari will not decode; they were rewritten
on 17 Sep 2026 and now serve `video/mp4` (read back 30 Oct 2026; `useReels.ts`
cache v4, Audit C81).

Writing to the `reels` bucket needs an authenticated user with the `admin` role
(`storage.objects` policies). The repo carries only the publishable key, so a
session working from the checkout **cannot** repair these objects — verified: both
`upload` and `update` return "new row violates row-level security policy".

The fix is a button. `/admin/reels` shows each reel's stored content type and, when
it is not a `video/*`, offers **Fix video type**: it downloads the object and puts
the same bytes back at the same path with the right type and a cache lifetime. It
refuses to write if the download size does not match what storage reports, because
an overwrite is destructive and there is no second copy. Do not tell the owner to
re-upload through the form instead — that writes a NEW path and inserts a SECOND
reel row.

`src/lib/mediaType.ts` decides the type. It ignores `file.type` unless it really
names a video: several Android pickers report `application/octet-stream` for an
ordinary .mp4, which is most likely how the seeded files ended up this way.

### Adding a reel

New reels go up through the `/admin/reels` form, by the owner (the admin login
above). What keeps a new one as fast as the others:

- The file in the live reels' format: 720 × 1280 H.264 High at about 1 Mbps,
  AAC, `+faststart` (the index first, so it plays while downloading). The
  seeded reels are 3.4 and 4.5 MB; an ad master at 1080p is 25–30 MB.
- A bundled cover in `src/lib/reelCovers.ts`: a 640 × 782 webp of the designed
  cover, so the tile paints at once instead of waiting on a signed poster. The
  form stores an upload as `uploads/<time>-<file name>`, so an edit's cover is
  keyed by its file name (`COVERS_BY_FILE`); upload the file under that name.
- The site's own host cannot serve the video: it ignores byte-range requests,
  and iOS will not play a video from a host that does.

A product page's gallery plays the reel made for the piece (its first tagged
piece) before one it only appears in (`reelForPiece`). Sandbox Chromium has no
H.264 decoder, so a reel's playback is checked with ffmpeg; the harness branch's
`reelpreview.mjs` shows the rail and galleries with new edits added, writing
nothing.

## The two advert landing pages (4 Dec 2026)

The owner asked for pages for adverts to land on: "Make one landing page with
baguette bracelet recent and its colors. We need for ads", then "Make one
landing page for these 3 set too ... like other all product page ... For ads"
and "We dont want this to create any double orders or inventory issues!"

- **`/baguette-bracelet`** (`src/pages/BaguetteBracelet.tsx`): one bracelet
  in seven colours. Shopify sells each colour as its own listing (listed
  3 Dec 2026, ₹1,299 each); `src/data/baguetteBracelet.ts` says which
  listings belong, their names (the advert's: Violet, Silver, Navy, Pink,
  Clear, Rouge, Noir) and their order. A row of swatches (each cut from the
  listing's close photograph by Shopify's CDN, `lib/baguetteBracelet`
  `swatchOf`) changes which listing the page sells. It is the product page's
  parts (clean and renewed layers, buttons, bag, `PdpOfferTracker`, `PdpTrust`,
  dropdowns, reviews) plus "Stack the colours" (`components/baguette`), which
  ticks two or three colours and adds them together, priced by `bundleEffect`.
  An advert for one colour links to `?colour=navy`. Picking a colour writes
  the address with `history.replaceState`, not the router, so seven colours
  tried are not seven PageViews; ViewContent goes once, for the colour the
  page opened on.
- **`/bold-nocturne-set`** (`src/pages/BoldNocturneSet.tsx`): the drops,
  bracelet and chain as `JewelCard`s, laid out as `GoldenHourEdit.tsx` (and
  so as `/jewellery`), with a switch: THE SET (default), OUR BESTSELLERS (the
  curated `resolveEdit` list) and ALL PIECES (`?view=bestsellers|all`). The
  430 KB catalogue is fetched only when a catalogue view opens. The set's
  price together shows only while all three can be bought, worked by promo.ts.
- **Neither page creates anything in Shopify.** No set or bundle listing: one
  with stock of its own would sell pieces the three listings also count.
  Every add is an existing variant through `CartContext` (`addItem`,
  `buyNow`), so stock comes off each listing once, at checkout. A piece
  already in the bag is not added again (the button reads "View bag", the
  stack's tile is fixed), every Add is disabled while the bag is busy, and a
  repeated add raises the line's quantity, which Shopify caps at its stock.
- **First paint.** Both are pre-built (`scripts/routes.ts`) and carry their
  listings in the HTML (`nf-baguette`, `nf-nocturne-set`), with small bundled
  copies behind that: `src/data/baguetteBraceletSnapshot.ts` and
  `src/data/boldNocturneSetSnapshot.ts`. Neither imports the 500 KB catalogue
  snapshot. Regenerate after a colour or piece changes in Shopify:
  `npx vite-node scripts/generate-baguette-snapshot.ts` and
  `npx vite-node scripts/generate-nocturne-snapshot.ts` (the catalogue's own
  generator writes the Baguette file too). A test fails while a listed handle
  has no first-paint entry.
- **Words.** Only what the listings and the product page already say. The one
  line of the page's own is the Baguette advert's "New colours are here" on
  the first photograph: take it off when the colours are no longer new.
- Shared fix that came with it: `normalizeMetalCopy` turned "…, in silver
  tone." into "…, in rhodium coated."; it now reads "…, rhodium coated."

### `/square-bracelet` (16 Dec 2026)

The owner: "a copy of the baguette page with two colour groups", Square
(Green, Blue, Blush, Violet, Noir, Lilac, Confetti) and Round (Clear, Navy,
Violet, Rouge, Green, Pink), showing "Pay online at checkout: extra 5% off"
so the page matches the ads.

- `src/pages/SquareBracelet.tsx` is a copy of the baguette page. Listings in
  `src/data/squareBracelet.ts`: Square is the Carré Bracelet (Champagne left
  out, as the owner's list does); Round is the Rivière Classique (3.5mm,
  box clasp), except **Green, which is the Rivière Bracelet
  (`vert-riviere-bracelet`, 4mm, fold-over clasp)**, because Rivière
  Classique has no green. Every colour's size, clasp and price come from its
  own listing, so nothing claims the round group is one design.
- Two rows of swatches, one radio group (`components/square`). **Each swatch
  is one real stone** (owner, 16 Dec 2026: "show stones direct colors"),
  cut by the Shopify CDN (`crop=region`) from the listing's macro photo:
  the photo's file name and a square in its pixels are `stone` in
  `data/squareBracelet.ts`, which `lib/squareBracelet` `stoneOf` reads. If a
  listing's macro photo is replaced, its swatch falls back to the flat
  `tint` and `squareBraceletSnapshot.test.ts` fails after the next snapshot
  regeneration until a stone is picked in the new photo. The
  h1 is the chosen colour's group ("Square Bracelet" / "Round Bracelet"), and
  the count and price are the group's. "Stack the colours" stacks the
  group's colours (`BaguetteStack`'s optional `tilePhoto`, here each
  listing's macro photo, found by its alt text or `-04`). Photographs keep
  the listing's own order. There is no "New colours" tag.
- Links name the group, because Green and Violet are in both:
  `?colour=round-green`. A bare `?colour=green` is the Square one.
- **The 5% is Fastrr's own `PrepaidDiscount`**, not the site's
  (`src/lib/prepaid.ts`). It doesn't combine with BUY2, BUY3 or NAIRA10 (no
  order has both), so the line says so beside it. If the rate changes in
  Fastrr, change `PREPAID_RATE`.
- First paint: `nf-square` plus `src/data/squareBraceletSnapshot.ts`.
  Regenerate with `npx vite-node scripts/generate-square-snapshot.ts`; the
  catalogue generator writes it too.

## The order of the shop pages follows sales

- `/jewellery` (each tab) and `/jewellery/collections/<slug>` open on the
  leads in `src/data/shopLeads.ts` (`SHOP_LEADS`: All, Rings, Bracelets,
  Earrings, Necklaces), then follow units sold, then page views
  (`lib/shopOrder` `orderForShop`). Sold-out pieces go to the end by
  themselves. A shopper's own sort always wins. The "Most loved" row is
  `MOST_LOVED` (only the former look draws it). To move a piece, edit the lists; don't match on names (a
  "prism" name match once sent every Prism piece to the top of Earrings).
- The owner's rule (19 Dec 2026): reel pieces and best sellers lead, the
  newest piece they name stays in front, and best sellers with deep stock
  go on the lists so stock runs down.
- Units sold are a copy from Shopify in `src/data/salesRank.ts` (90 days and
  the last 30, `SALES_AS_OF`). It goes stale: its header has the two
  ShopifyQL queries to refresh it. The "Bestseller" badge and the PDP's
  "Popular" tag are the ten in-stock pieces that sold most, from the same
  file; Shop All marks only the first three of them.

## There is ONE jewellery PDP, and /products hops to it

Ads and the Shopify catalogue link to `/products/<handle>`; the site links to
`/jewellery/<handle>`. These are different components — `ProductDetail` (apparel
template) and `JewelDetailNext` (the real jewellery page at `/jewellery/<handle>`,
App.tsx and routeCode.ts, which carries the offer panel and the reel;
`JewelDetail.tsx` is kept unrouted). `ProductDetail` redirects jewellery there,
**keeping the query string**, because ad clicks arrive with `?fbclid=` and
`utm_*` and dropping them blinds the pixel on the page that fires ViewContent.

Do not "fix" this by adding a second redirect — one already exists and is
correct. Apparel must KEEP rendering on `/products/<handle>`: `JewelDetail`
cannot render it and bounces it to the listing.

Which line a product belongs to is decided in one place, `isJewelleryProduct`:
vendor `Naira Petite` (or a jewellery-ish productType). Verified against the
live store — all 19 apparel products are vendor `Naira Flore`, all jewellery is
`Naira Petite`, so nothing is misrouted.

The hop now happens BEFORE React boots. `index.html` carries a tiny inline
rewrite (marker `<!--NAIRA_JEWELLERY_REDIRECT-->`, injected at build time by the
`naira-jewellery-redirect` plugin in `vite.config.ts` from
`src/data/jewelleryHandles.ts`, so there is one source of truth). It sits ahead
of the pixel and Clarity snippets on purpose: those used to record
`/products/...` as the page, which is why Clarity shows rows for pages nobody
stayed on. It uses `replaceState`, so Back returns to the ad rather than to a
URL that only redirects again. The plugin FAILS THE BUILD if it parses fewer
than 20 handles — a reformat of the generated file must not silently ship an
empty map. The ProductDetail redirect stays as the fallback for a handle not in
the list. A handle Shopify does not return (a piece unlisted since the ad or
catalogue entry was made), and the bare `/products` / `/product` prefixes, go to
the `/jewellery` listing with the query kept — they used to end on a "Coming
soon" page whose only button led to the apparel line. Verified 24 Sep: all 55
jewellery URLs in the Meta catalogue (`www.nairaflore.com/products/<handle>?…
&variant=…`, 302'd to the apex) reach their `/jewellery/` page with the query
intact; the 18 apparel entries render on `/products/`.

**This host does not honour `public/_headers` or `_redirects`** — verified live,
nairaflore.com returns no CSP and no X-Frame-Options despite `_headers` setting
both. So a server-side 301 is not available, and the security headers in that
file are NOT in effect.

`src/data/jewelleryHandles.ts` also lets ProductDetail's own hop happen on the
first render instead of after a Shopify lookup. The bundled catalogue knows only 21 of 55 pieces, so
35 — including most handles the catalogue ads point at — used to mount the
apparel page and fetch before redirecting. Measured: 2 round trips and 396 ms
down to 1 and 256 ms. A handle missing from that list costs a round trip, never
correctness, so it going stale is a slowdown rather than a broken page.

The PDP has the same gap, and it is closed by `src/data/jewellerySnapshot.ts`:
every live piece the hand-authored `jewellery.ts` does not carry, generated from
the store so the page draws on first paint instead of showing "Loading piece"
until Shopify answers. `prism-riviere-bracelet` — the most-advertised piece —
used to sit on that skeleton for 1.3–4 s; measured after, ~250 ms with Shopify
delayed by 3 s. JewelDetail consults the snapshot ONLY until live data arrives,
so a piece unlisted since the snapshot was taken never stays buyable, and a
snapshot price is replaced by the live one within the same visit. It is
imported only by JewelDetail so it stays out of the main chunk (+17 KB gzip on
that route, main unchanged).

Regenerate both files together from one live query:

```
npx vite-node scripts/generate-jewellery-snapshot.ts
```

`jewellerySnapshot.test.ts` fails if any handle in `jewelleryHandles.ts` has no
first-paint data, so adding a piece in Shopify and regenerating only one file
fails the suite rather than bringing the skeleton back. Run it whenever pieces
go live: on 18 Oct the 31 Edition Two pieces, already in the catalogue ads, were
in neither file, and an ad click on one reached the piece only after the slow
redirect (about 2.4 s on the live site).

## A page whose code never arrives

Every route is code-split, so a tab opened before a rebuild still points at
chunk files the server no longer has: the next navigation fails to import and
the screen goes blank. `src/lib/chunkFailure.ts` owns the one rule — recognise
each browser's wording (`chunkFailure.test.ts` pins Safari's "Importing a
module script failed", the wording that blanked an iPhone) and reload **once**
per session, so a genuinely missing file cannot reload the tab forever.

The two listeners in `main.tsx` only catch a download that fails on its own.
When React throws the same failure while rendering a route, `React.lazy` has
already attached its own handlers to the import's promise (so no
`unhandledrejection` fires) and Vite's preload event exists only in built
output — neither listener sees it. `ChunkErrorBoundary`, wrapped around
`AppShell` in `App.tsx`, is what saves that path, and it shows a brand panel
rather than a blank page. Keep it outside `AppShell`: a failure in the header
or the bag has to land on it too.

## Conventions

- Comments explain *why*, never *what*. Match the density already in the file.
- Tests pin the bug, with a comment naming the failure the test prevents.
- Work on the branch you were assigned; never push to `main` without being asked.
