# Free Toggle Link Chain (11 Dec 2026)

The owner's ask: a free Toggle Link Chain with qualifying orders, set up the
way the 10% and 20% offers reach Shopify and Fastrr. The line is ₹4,000 or
more **after** the bag's discount ("Make it for 4000 and above").

## How it works

Fastrr takes exactly one coupon, and that is BUY2 or BUY3, so the chain
cannot be a second code. It goes into the order as a product instead:

1. Shopify holds a separate listing, **Toggle Link Chain — Free Gift**
   (handle `toggle-link-chain-free-gift`, product `10460975464610`,
   variant `51190855237794`, SKU `YF5143-GIFT`). Price ₹0, compare-at ₹999,
   tagged `free-gift` and `not-for-sale`, in no sales channel, so it never
   appears on the site, Meta or Google.
2. When the shopper taps Checkout, the site works out the pieces' total after
   the one coupon it sends. At ₹4,000 or more it adds the gift variant to the
   Fastrr order once and notes `free_gift: Toggle Link Chain` on it.
3. Fastrr reads prices from Shopify, so the chain line is ₹0 and BUY2/BUY3
   still apply to everything else. Shopify takes the chain off the gift
   listing's stock.
4. The bag shows the chain as a free line once it is earned, and stops
   suggesting the paid chain.

## Shopify changes made today (with the owner's word)

- BUY4 (30%) switched off; it reads EXPIRED. Active: BUY2, BUY3, NAIRA10,
  FRIENDSANDFAMILY.
- The gift listing created as above.
- Stock: 20 chains moved at Forest Colony Parijat Nagar with reason
  "promotion": Toggle Link Chain 86 → 66, gift listing 0 → 20.
- The gift listing sells past zero (so a qualifying order is never blocked).
  If its count goes negative, move more chains across or end the offer.

## Site change

Branch `free-chain` (commit `2b1ff521`, from main `786ad733`), also saved
here as `free-chain.patch`. Files: `src/lib/giftOffer.ts`,
`src/lib/fastrr.ts`, `src/components/CartDrawerNext.tsx`, tests, and the
CLAUDE.md / AGENTS.md / roadmap.md notes (BUY4 box ticked).

Checks: type check clean; 1,307 of 1,308 tests pass (the one failure is the
long-standing `useReels.test.ts`); full build pre-renders 281 of 281 routes;
the bag checked at 390px with a stand-in bag (no Shopify cart, mutations
refused, Fastrr blocked): `bag-earned-390.png`.

## Not covered

- If Fastrr fails to start and the shopper falls back to Shopify's own
  checkout, no chain is added.
- Fastrr's own 5% prepaid discount comes after; a ₹4,000 order paid online
  can end a little under ₹4,000 and still get the chain.
- Someone tampering with the checkout hand-off could add the gift to a small
  order. Watch for orders under ₹4,000 carrying `YF5143-GIFT`.

## Still to do

- Pushed to main as `2b1ff521` on 11 Dec 2026 at the owner's word. Next: Publish in Lovable.
- One Fastrr test checkout of ₹4,000+ (stop before paying): a ₹0 Toggle Link
  Chain line, total unchanged.
