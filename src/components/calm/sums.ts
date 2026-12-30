import { CHAIN_GIFT, qualifiesForChain } from "@/lib/giftOffer";
import { PREPAID_RATE } from "@/lib/prepaid";
import { discountedSubtotal, earnedQuantityOffer, getPromoCode, nextQuantityOffer, resolveCartDiscount, TOP_QUANTITY_OFFER } from "@/lib/promo";

/*
  Every figure on the page and in the bag, by the shop's own rules (promo.ts,
  giftOffer.ts, prepaid.ts). Nothing is priced anywhere else.
*/
type Priced = { price: number; was?: number | null; quantity?: number };

export const sumOf = (lines: readonly Priced[]) => {
  const many = (l: Priced) => l.quantity ?? 1;
  const pieces = lines.reduce((n, l) => n + many(l), 0);
  const goods = lines.reduce((n, l) => n + l.price * many(l), 0);
  const mrp = lines.reduce((n, l) => n + Math.max(l.price, l.was ?? 0) * many(l), 0);
  const offer = resolveCartDiscount({ totalItems: pieces, promoCode: getPromoCode() });
  const total = discountedSubtotal(goods, offer);
  return {
    pieces,
    goods,
    total,
    mrp,
    /** Under the MRP, offers included. */
    saves: Math.max(0, mrp - total),
    /** What the offer alone takes off the same pieces bought one at a time. */
    off: goods - total,
    rate: offer.rate,
    chain: qualifiesForChain(total),
    /** What is missing until it is free, in the prices on the pieces: it goes down by just what the next one costs. */
    chainShort: qualifiesForChain(total) ? 0 : Math.ceil(CHAIN_GIFT.minimum / (1 - offer.rate)) - goods,
    /** The total when it is paid online: a further 5% taken at the checkout. */
    online: Math.round(total * (1 - PREPAID_RATE)),
  };
};

/** The most the offer takes off, and from how many pieces. */
export const most = { pieces: TOP_QUANTITY_OFFER.minQuantity, rate: TOP_QUANTITY_OFFER.rate };
/** What so many pieces are off. */
export const rateAt = (pieces: number) => earnedQuantityOffer(pieces)?.rate ?? 0;
/** What each of so many pieces of one price costs then. */
export const eachAt = (price: number, pieces: number) => Math.round(price * (1 - rateAt(pieces)));
/** The rate the next piece brings, or null when it stays the same: `now` is what her bag is off already, by the pieces in it or by a code of her own. */
export const nextRate = (pieces: number, now = earnedQuantityOffer(pieces)?.rate ?? 0) => {
  const next = nextQuantityOffer(pieces);
  return next && next.minQuantity === pieces + 1 && next.rate > now ? next.rate : null;
};

/** A crossed-out price in a family of colours only if every colour has one. Or it comes and goes under the thumb, at the same price. */
export const evenWas = <T extends Priced & { family?: string }>(pieces: T[]): T[] => {
  const some = new Set(pieces.filter((p) => p.family && !(p.was && p.was > p.price)).map((p) => p.family));
  return pieces.map((p) => (p.was && some.has(p.family) ? { ...p, was: null } : p));
};

export const percent = (rate: number) => `${Math.round(rate * 100)}%`;
/* One writer for all of them: made anew for every price it kept a slow phone busy for 0.15 s where the whole shop is drawn. */
const INDIAN = new Intl.NumberFormat("en-IN");
export const rupees = (n: number) => `₹${INDIAN.format(Math.round(n))}`;
const COUNT = ["", "", "both", "all three", "all four", "all five", "all six", "all seven", "all eight", "all nine"];
/** So many pieces, in words. */
export const allOf = (n: number) => COUNT[n] || `all ${n}`;
