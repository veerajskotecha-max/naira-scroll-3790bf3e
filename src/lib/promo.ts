/* Cart discount handling.

   One discount reaches the checkout and one only. Fastrr's buyDirect carries a
   single coupon — joining two with a comma was tested against the live
   checkout and made it apply NEITHER (couponCodes [], totalDiscount 0.00) — so
   the bag resolves exactly one code and never quotes a stacked total it cannot
   deliver. */
import { freeCount, freeOf, offerNext, offerNow, OFFER_WORDS, THE_OFFER } from "@/lib/theOffer";

/* The codes the bag knows: the one offer's (lib/theOffer.ts), and no other.
   The codes of the offers before it (BUY2, BUY3, BUY4, NAIRA10,
   FRIENDSANDFAMILY) are unknown codes now. Typed by hand, or kept from an
   earlier visit, they are worth nothing in the bag, are not shown and are
   never handed to Fastrr, whatever Shopify still holds. */
export const PROMO_DISCOUNTS = { [THE_OFFER.code]: THE_OFFER.rate } as const;

export type PromoCode = keyof typeof PROMO_DISCOUNTS;
export const ACCEPTED_PROMO_CODES = Object.keys(PROMO_DISCOUNTS) as PromoCode[];

/** Removes pasted whitespace and punctuation so mobile autofill cannot invalidate a real code. */
export const normalizePromoCode = (code: string) =>
  code.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, "");

export const isAcceptedPromoCode = (code: string): code is PromoCode =>
  Object.prototype.hasOwnProperty.call(PROMO_DISCOUNTS, code);

export const getPromoDiscountRate = (code: string | null): number => {
  const normalized = normalizePromoCode(code ?? "");
  return isAcceptedPromoCode(normalized) ? PROMO_DISCOUNTS[normalized] : 0;
};

/*
  What the bag earns by its number of pieces: one offer, one rung
  (lib/theOffer.ts). Before it there were two, Buy 2 at 10% and Buy 3 at 20%,
  and for a while a third; every consumer reads the rungs from here, and their
  number too, so the bag, the pages and the checkout always follow the same
  list. A rung's `rate` is what it takes off two pieces of one price; what it
  takes off a bag is counted from the pieces themselves (`resolveCartDiscount`).

  The rung is a CODE in Shopify, not an automatic discount, and that is
  deliberate — Fastrr, which owns the payment page, ignores Shopify automatic
  discounts entirely (verified live: an active "2 or more, 10% off" automatic
  discount left a two-item bag at totalPrice 2398.00, totalDiscount 0.00). A
  code travels with the bag and is honoured. The shopper never types it; the
  bag applies it once it has the pieces.
*/
export const QUANTITY_OFFERS = [THE_OFFER] as const;

export type QuantityOffer = (typeof QUANTITY_OFFERS)[number];

/* One equal column per rung, for every grid of rungs (the bag's labels, the
   product page's offer box, the old bag's labels). Literal class names, so
   Tailwind's scanner sees each one; a ladder longer than the map fails to
   compile here instead of falling back to a fixed count. */
const GRID_COLS = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4" } as const;
export const RUNG_GRID_COLS: string = GRID_COLS[QUANTITY_OFFERS.length];

/** The top rung — what the ladder is worth once fully climbed. */
export const TOP_QUANTITY_OFFER = QUANTITY_OFFERS[QUANTITY_OFFERS.length - 1];

/** The best rung the bag has already earned, or null below the first. */
export const earnedQuantityOffer = (totalItems: number): QuantityOffer | null =>
  [...QUANTITY_OFFERS].reverse().find((o) => totalItems >= o.minQuantity) ?? null;

/** The next rung up, or null once the ladder is topped out. */
export const nextQuantityOffer = (totalItems: number): QuantityOffer | null =>
  QUANTITY_OFFERS.find((o) => totalItems < o.minQuantity) ?? null;

/** How many more pieces reach the next rung, or 0 at the top. */
export const itemsToQuantityOffer = (totalItems: number): number => {
  const next = nextQuantityOffer(totalItems);
  return next ? Math.max(0, next.minQuantity - totalItems) : 0;
};

/**
 * Where the rung at `index` sits on a ladder track, 0 to 1: each rung at the
 * middle of its own equal share of the track (the middle of it for the one
 * rung there is; 1/4 and 3/4 while there were two). A track that placed them
 * by piece count put two neighbouring rungs a quarter of the width apart with
 * the last at the very end, and on a 280px phone their labels ran into each
 * other; centred in equal shares, a label always has its own share of the
 * width.
 */
export const rungPosition = (index: number): number => (index + 0.5) / QUANTITY_OFFERS.length;

/**
 * How full the offer bar should be, 0 to 1, on the track `rungPosition` lays
 * out: it meets each rung as the bag reaches that rung's pieces, runs evenly
 * between them (one piece is half the way to two), and is full once the top
 * rung is reached.
 *
 * Measured across the WHOLE ladder rather than per rung, so the bar keeps
 * creeping forward as pieces go in instead of snapping back to empty each time
 * a rung is cleared.
 */
export const quantityOfferProgress = (totalItems: number): number => {
  const items = Math.max(0, totalItems);
  if (items >= TOP_QUANTITY_OFFER.minQuantity) return 1;
  let fromItems = 0;
  let fromAt = 0;
  for (const [index, offer] of QUANTITY_OFFERS.entries()) {
    const at = rungPosition(index);
    if (items <= offer.minQuantity) return fromAt + ((items - fromItems) / (offer.minQuantity - fromItems)) * (at - fromAt);
    fromItems = offer.minQuantity;
    fromAt = at;
  }
  return 1;
};

type Line = { price: number; quantity?: number };

/** The bag as a page knows it: its sum and its count, and its lines where it has them. */
export type BagOf = { subtotal: number; totalItems: number; promoCode?: string | null; lines?: readonly Line[] };

export type ResolvedDiscount = {
  /** The single code the checkout carries, or null when nothing applies. */
  code: string | null;
  /** How much of the bag's sum it takes off, 0 to 1. */
  rate: number;
  /** The same in rupees, where the pieces were known: the sum of those that are free. */
  off?: number;
  /** True when the bag earned it rather than the shopper typing it. */
  automatic: boolean;
};

/**
 * The one discount the order gets.
 *
 * One piece earns nothing, two or more earn B1G1: one of every two is free,
 * those that cost least (lib/theOffer `freeOf`). `lines` are the pieces with
 * their prices; without them all are taken to cost the same, which is right
 * for the code and for the pieces, and an estimate for the rupees. B1G1 typed
 * by hand needs the two pieces as well, since Shopify holds it to them, and
 * any other code, typed or kept from before (BUY2, BUY3, NAIRA10,
 * FRIENDSANDFAMILY), is worth nothing and leaves the bag with what it earned.
 */
export const resolveCartDiscount = (input: {
  totalItems: number;
  promoCode?: string | null;
  lines?: readonly Line[];
}): ResolvedDiscount => {
  const earned = earnedQuantityOffer(input.totalItems);
  if (!earned) return { code: null, rate: 0, automatic: false };
  const automatic = normalizePromoCode(input.promoCode ?? "") !== earned.code;
  if (!input.lines) return { code: earned.code, rate: freeCount(input.totalItems) / input.totalItems, automatic };
  const goods = input.lines.reduce((sum, line) => sum + line.price * (line.quantity ?? 1), 0);
  const { off } = freeOf(input.lines);
  return { code: earned.code, rate: goods > 0 ? off / goods : 0, off, automatic };
};

/** What the shopper pays for the goods, before shipping. */
export const discountedSubtotal = (subtotal: number, resolved: ResolvedDiscount): number =>
  Math.round(resolved.off !== undefined ? subtotal - resolved.off : subtotal * (1 - resolved.rate));

/** The bag's lines; where only its sum and its count are known, that many pieces of one price. */
const linesIn = (bag: BagOf): readonly Line[] => bag.lines ?? (bag.totalItems > 0 ? [{ price: bag.subtotal / bag.totalItems, quantity: bag.totalItems }] : []);

/**
 * What more pieces do to the bag: what they add to the total and what the bag
 * then saves on them, by the same resolver and rounding as the checkout. They
 * never make the total less. Beside one piece of ₹2,899 another of ₹2,499 adds
 * nothing, one of ₹3,299 adds ₹400. As the third piece one of ₹899 adds
 * ₹2,499: it is the free one then, and the second is paid.
 */
export const addsEffect = (bag: BagOf, prices: readonly number[]) => {
  const lines = linesIn(bag);
  const sum = prices.reduce((total, price) => total + price, 0);
  const now = discountedSubtotal(bag.subtotal, resolveCartDiscount({ totalItems: bag.totalItems, promoCode: bag.promoCode, lines }));
  const after = resolveCartDiscount({ totalItems: bag.totalItems + prices.length, promoCode: bag.promoCode, lines: [...lines, ...prices.map((price) => ({ price }))] });
  const adds = discountedSubtotal(bag.subtotal + sum, after) - now;
  return { sum, adds, saves: Math.max(0, sum - adds), rate: after.rate };
};

/** The same for one more piece. */
export const addOnEffect = (bag: BagOf, price: number) => {
  const { adds, saves, rate } = addsEffect(bag, [price]);
  return { adds, saves, rate };
};

/** The offer's line in the bag: what is free in it now, or what the next piece brings. */
export const ladderHeadline = (totalItems: number, _appliedRate = 0): string =>
  totalItems <= 0 ? OFFER_WORDS.line : totalItems % 2 === 0 ? offerNow(totalItems) : offerNext(totalItems);

/**
 * What each of two pieces of this price comes to, rounded as the bag rounds
 * its total: half of it, since one of the two is free.
 */
export const pieceAtRung = (price: number, offer: { code: string; rate: number }): number =>
  discountedSubtotal(price, { code: offer.code, rate: offer.rate, automatic: true });

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/**
 * A page's line about the offer, for this piece against the bag as Shopify
 * last confirmed it. Empty, it says that no code is needed. Holding pieces, it
 * says what adding THIS one does to the bag's total, by the bag's own resolver
 * and rounding (`addOnEffect`), so the figure is the one the bag then shows.
 */
export const pdpOfferStatus = (bag: BagOf, price: number): string => {
  if (bag.totalItems <= 0) return "Applied in your bag. No code needed.";
  const { adds } = addOnEffect(bag, price);
  if (adds <= 0) return "Free with what is in your bag.";
  if (bag.totalItems % 2 === 0) return `${offerNext(bag.totalItems)}. This one adds ${rupees(adds)} to your total.`;
  return `Adds ${rupees(adds)} to your total, not ${rupees(price)}: the lower-priced piece is free.`;
};

const CODE_KEY = "naira-promo-code";
const SEEN_KEY = "naira-promo-popup-seen";
const LEAD_KEY = "naira-promo-lead";

export const PROMO_EVENT = "naira-promo-changed";

const emit = () => {
  try {
    window.dispatchEvent(new CustomEvent(PROMO_EVENT));
  } catch {
    /* noop */
  }
};

/* The code typed into the bag, if the shop still takes it. One kept from an
   offer that has ended is no code: it is not shown, resolved or put on a
   checkout link. */
export const getPromoCode = (): string | null => {
  try {
    const kept = normalizePromoCode(localStorage.getItem(CODE_KEY) ?? "");
    return isAcceptedPromoCode(kept) ? kept : null;
  } catch {
    return null;
  }
};

export const setPromoCode = (code: string) => {
  try {
    localStorage.setItem(CODE_KEY, normalizePromoCode(code));
  } catch {
    /* noop */
  }
  emit();
};

export const clearPromoCode = () => {
  try {
    localStorage.removeItem(CODE_KEY);
  } catch {
    /* noop */
  }
  emit();
};

export const hasSeenPromoPopup = (): boolean => {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return true;
  }
};

export const markPromoPopupSeen = () => {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* noop */
  }
};

export const savePromoLead = (lead: { channel: "email" | "whatsapp"; value: string }) => {
  try {
    localStorage.setItem(LEAD_KEY, JSON.stringify({ ...lead, at: new Date().toISOString() }));
  } catch {
    /* noop */
  }
};

/**
 * Appends a discount code to a Shopify checkout URL.
 *
 * Defaults to the stored code, but callers that have already resolved which
 * discount wins (see `resolveCartDiscount`) must pass it in — otherwise the
 * URL would carry the typed code while the cart carries the earned one.
 */
export const applyPromoToCheckoutUrl = (url: string, override?: string | null): string => {
  const code = override === undefined ? getPromoCode() : override;
  if (!code) return url;
  try {
    const next = new URL(url);
    next.searchParams.set("discount", code);
    return next.toString();
  } catch {
    return url;
  }
};
