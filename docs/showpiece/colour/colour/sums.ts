import { CHAIN_GIFT, qualifiesForChain } from "@/lib/giftOffer";
import { PREPAID_RATE } from "@/lib/prepaid";
import { discountedSubtotal, earnedQuantityOffer, nextQuantityOffer, resolveCartDiscount } from "@/lib/promo";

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
  const offer = resolveCartDiscount({ totalItems: pieces });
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
    chainPart: Math.max(0, Math.min(1, total / CHAIN_GIFT.minimum)),
    /** What is missing until it is free. Every price on the page has the offer in it already, so the two can be compared. */
    chainShort: qualifiesForChain(total) ? 0 : CHAIN_GIFT.minimum - total,
    /** The total when it is paid online: a further 5% taken at the checkout. */
    online: Math.round(total * (1 - PREPAID_RATE)),
  };
};

/** What each line added to the total when it came: the first one its own price, every other one as much as the total grew by it, the offer on all of them in it. That is the number on the button that put it there. `part`: that number, kept; it stands for as long as they all come to the total. After one is taken out the offer is another one, and each is reckoned anew, in the order they came. */
export const partsOf = (lines: readonly (Priced & { part?: number })[]) => {
  const kept = lines.map((l) => l.part ?? NaN);
  if (kept.reduce((n, x) => n + x, 0) === sumOf(lines).total) return kept;
  return lines.map((_, i) => sumOf(lines.slice(0, i + 1)).total - sumOf(lines.slice(0, i)).total);
};
/** What the total grows by with one more. */
export const addsTo = (lines: readonly Priced[], piece: Priced) => sumOf([...lines, piece]).total - sumOf(lines).total;

/** What so many pieces are off. */
export const rateAt = (pieces: number) => earnedQuantityOffer(pieces)?.rate ?? 0;
/** The rate the next piece brings, or null when it stays the same. */
export const nextRate = (pieces: number) => {
  const now = earnedQuantityOffer(pieces)?.rate ?? 0;
  const next = nextQuantityOffer(pieces);
  return next && next.minQuantity === pieces + 1 && next.rate > now ? next.rate : null;
};

export const percent = (rate: number) => `${Math.round(rate * 100)}%`;
export const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const all = (pieces: number) => (pieces === 2 ? "both" : `all ${pieces}`);
