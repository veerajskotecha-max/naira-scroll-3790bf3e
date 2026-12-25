import { CHAIN_GIFT, qualifiesForChain } from "@/lib/giftOffer";
import { PREPAID_RATE } from "@/lib/prepaid";
import { discountedSubtotal, earnedQuantityOffer, nextQuantityOffer, resolveCartDiscount } from "@/lib/promo";

/*
  Every figure on the page and in the bag, by the shop's own rules (promo.ts,
  giftOffer.ts, prepaid.ts). Nothing is priced anywhere else.
*/
type Priced = { handle?: string; price: number; was?: number | null; quantity?: number };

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
    /** What the offer alone takes off the same pieces bought one at a time: every line crosses out its own price, and the total their sum. */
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

/** What each line comes to once the offer is off. The parts add up to the total. The odd rupee of the rounding sits on the dearest line whose price no other line has, so two as dear always read the same; when all have a twin, on the dearest, and always on the same one. */
export const sharesOf = (lines: readonly Priced[]) => {
  const { goods, total } = sumOf(lines);
  const full = lines.map((l) => l.price * (l.quantity ?? 1));
  const parts = full.map((f) => (goods ? Math.round((f / goods) * total) : 0));
  const odd = total - parts.reduce((n, x) => n + x, 0);
  const name = (i: number) => lines[i].handle ?? "";
  const alone = (i: number) => Number(full.filter((f) => f === full[i]).length === 1);
  const before = (i: number, k: number) => alone(i) - alone(k) || full[i] - full[k] || Number(name(i) < name(k)) - Number(name(k) < name(i));
  if (odd) parts[full.reduce((best, _, i) => (before(i, best) > 0 ? i : best), 0)] += odd;
  return parts;
};

/** The rate the next piece brings, or null when it stays the same. */
export const nextRate = (pieces: number) => {
  const now = earnedQuantityOffer(pieces)?.rate ?? 0;
  const next = nextQuantityOffer(pieces);
  return next && next.minQuantity === pieces + 1 && next.rate > now ? next.rate : null;
};

/** What one more piece comes to once it is there: its part of the new total. The price it is offered at. */
export const shareWith = (lines: readonly Priced[], piece: Priced) => sharesOf([...lines, piece])[lines.length];

export const percent = (rate: number) => `${Math.round(rate * 100)}%`;
export const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const all = (pieces: number) => (pieces === 2 ? "both" : `all ${pieces}`);
