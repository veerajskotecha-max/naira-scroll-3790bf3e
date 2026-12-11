import { discountedSubtotal, QUANTITY_OFFERS, resolveCartDiscount } from "@/lib/promo";

/*
  The free Toggle Link Chain: one with every order whose goods come to
  ₹4,000 or more after the bag's discount (the owner, 11 Dec 2026: "Make it
  for 4000 and above"). Worth ₹999, the chain's own price on the site.

  How it reaches the order. Fastrr carries exactly ONE coupon (see fastrr.ts),
  and that one is BUY2 or BUY3, so the gift cannot be a second code. Instead
  Shopify holds a listing of its own, "Toggle Link Chain — Free Gift"
  (handle toggle-link-chain-free-gift), priced ₹0 with the chain's ₹999 as its
  compare-at price, and the checkout hand-off adds that variant to the order
  when the bag qualifies. Fastrr reads every price from Shopify, so the line
  is ₹0 and BUY2/BUY3 apply to the rest exactly as before.

  Stock: the gift listing holds chains moved out of the Toggle Link Chain
  listing (20 on 11 Dec 2026), so a gift comes off the gift listing's count
  once, and the chains on sale are never counted twice. It sells past zero
  (inventory policy CONTINUE) so a ₹4,000 order is never blocked by it: a
  negative count means move more chains across in Shopify, or end the offer.

  The listing is in no sales channel: the site's catalogue, Meta and Google
  never see a ₹0 chain, and a Shopify cart cannot be made with it. It is
  tagged free-gift and not-for-sale.
*/
export const CHAIN_GIFT = { minimum: 4000, worth: 999 } as const;

/** The ₹0 "Toggle Link Chain — Free Gift" variant the checkout adds, as Shopify's number. */
export const CHAIN_GIFT_VARIANT_ID = "51190855237794";

// Gift eligibility is independent of piece count and never changes coupon selection.
export const qualifiesForChain = (goodsTotal: number) =>
  Number.isFinite(goodsTotal) && goodsTotal >= CHAIN_GIFT.minimum;

type Line = { variantId?: string | null; price: number; quantity: number };
const isGiftLine = (line: Line) => String(line.variantId ?? "").endsWith(`/${CHAIN_GIFT_VARIANT_ID}`) || line.variantId === CHAIN_GIFT_VARIANT_ID;

/**
 * Whether the order handed to the checkout earns the chain: the pieces'
 * total after the one discount the bag resolved (`couponCode`, as the bag
 * hands it to Fastrr), the gift itself left out, at ₹4,000 or more.
 */
export const orderEarnsChain = (lines: readonly Line[], couponCode?: string | null): boolean => {
  const pieces = lines.filter((line) => !isGiftLine(line) && line.price > 0 && line.quantity > 0);
  const subtotal = pieces.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const totalItems = pieces.reduce((sum, line) => sum + line.quantity, 0);
  return qualifiesForChain(discountedSubtotal(subtotal, resolveCartDiscount({ totalItems, promoCode: couponCode })));
};

/** True when the order already carries the gift line (never add a second). */
export const hasGiftLine = (lines: readonly Line[]) => lines.some(isGiftLine);

export const offerMilestoneStates = (totalItems: number, goodsTotal: number, muted = false) => [
  ...QUANTITY_OFFERS.map((offer) => !muted && totalItems >= offer.minQuantity),
  !muted && qualifiesForChain(goodsTotal),
];

export const offerMilestoneProgress = (totalItems: number, goodsTotal: number, muted = false) => {
  const reached = offerMilestoneStates(totalItems, goodsTotal, muted);
  const last = reached.lastIndexOf(true);
  if (last === reached.length - 1) return 1;
  return last >= 0 ? (last + 0.5) / reached.length : !muted && totalItems > 0 ? 0.25 / reached.length : 0;
};

export const milestonePosition = (index: number) => (index + 0.5) / (QUANTITY_OFFERS.length + 1);
