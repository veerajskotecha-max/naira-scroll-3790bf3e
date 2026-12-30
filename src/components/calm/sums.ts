import { CHAIN_GIFT, qualifiesForChain } from "@/lib/giftOffer";
import { PREPAID_RATE } from "@/lib/prepaid";
import { discountedSubtotal, getPromoCode, resolveCartDiscount } from "@/lib/promo";
import { freeOf, freeUpTo } from "@/lib/theOffer";

/*
  Every figure on the page and in the bag, by the shop's own rules (theOffer.ts,
  promo.ts, giftOffer.ts, prepaid.ts). Nothing is priced anywhere else.
*/
type Priced = { price: number; was?: number | null; quantity?: number };

export const sumOf = (lines: readonly Priced[]) => {
  const many = (l: Priced) => l.quantity ?? 1;
  const { free } = freeOf(lines);
  const pieces = lines.reduce((n, l) => n + many(l), 0);
  const goods = lines.reduce((n, l) => n + l.price * many(l), 0);
  const mrp = lines.reduce((n, l) => n + Math.max(l.price, l.was ?? 0) * many(l), 0);
  const offer = resolveCartDiscount({ totalItems: pieces, promoCode: getPromoCode(), lines });
  const total = discountedSubtotal(goods, offer);
  return {
    pieces,
    goods,
    total,
    mrp,
    /** Under the MRP, offers included. */
    saves: Math.max(0, mrp - total),
    /** What the offer takes off: the pieces that are free, at their own prices. */
    off: goods - total,
    /** How many of each line are free, line by line. */
    free,
    /** Up to what price one more piece costs nothing; 0 while the next one is one to pay for. */
    upTo: freeUpTo(lines),
    /** The dearest of those that are free. A piece of this price or more adds just its own price to an even number of them. */
    dearest: Math.max(0, ...lines.filter((_, i) => free[i]).map((l) => l.price)),
    chain: qualifiesForChain(total),
    /** What is missing until the chain is free. */
    chainShort: Math.max(0, CHAIN_GIFT.minimum - total),
    /** The total when it is paid online: a further 5% taken at the checkout. */
    online: Math.round(total * (1 - PREPAID_RATE)),
  };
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
