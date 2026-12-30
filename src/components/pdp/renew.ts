import { addsEffect, type BagOf } from "@/lib/promo";
import { OFFER_WORDS, offerNext, offerNow } from "@/lib/theOffer";

/*
  The renewed product page's own arithmetic and wording, kept apart from the
  components so each can be tested without a browser.
*/

/**
 * One sentence to sit under the price: the first sentence of the piece's own
 * description, when it is short enough to be read at a glance. A long first
 * sentence gives nothing (the description, open below, says it in full), and
 * so does one that is an announcement or a question rather than a line about
 * the piece ("Adjustable version is live!" on Cushion Halo Ring).
 */
export const ledeOf = (blurb: string | undefined, max = 90): string | null => {
  const text = (blurb ?? "").trim();
  if (!text) return null;
  const end = text.search(/[.!?](\s|$)/);
  const first = (end < 0 ? text : text.slice(0, end + 1)).trim();
  return first.length >= 12 && first.length <= max && first.length < text.length && first.endsWith(".") ? first : null;
};

/**
 * A piece sold as a set says what is in it, in the listing's own words (the
 * "Set" row of its details): "In the set: three pairs, huggie hoops, clover
 * studs and round solitaire studs." Its first sentence ("Three ways to wear
 * one idea.") never said that ₹1,499 buys three pairs (the copy review,
 * 25 Nov 2026). Nothing when the row is missing, a stub, or too long.
 */
export const setLede = (value: string | undefined, max = 100): string | null => {
  const text = (value ?? "").trim().replace(/\.$/, "");
  if (text.length < 8) return null;
  const line = `In the set: ${/^[A-Z][a-z]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text}.`;
  return line.length <= max ? line : null;
};

/**
 * What adding these pieces together does to the bag: what they add to its
 * total, what that saves against their own prices, and the rate the bag then
 * has. The bag's own resolver and rounding (promo.ts), so the figures are the
 * ones the bag shows once they are in.
 */
export const bundleEffect = (bag: BagOf, prices: readonly number[]) => addsEffect(bag, prices);

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** The offer in one sentence, for a bag with nothing in it yet. */
export const OFFER_OPEN_LINE = OFFER_WORDS.how;

/**
 * The page's sentence about the offer, for this piece against the bag as it
 * stands; nothing on an empty bag. The arithmetic is promo.ts's, the bag's own
 * resolver and rounding; only the words are the page's.
 *
 * `inBag`: this very piece, as chosen, is already in the bag. The page then
 * stops selling it and says what one more piece would do.
 */
export const offerLine = (bag: BagOf, price: number, inBag = false): string => {
  if (bag.totalItems <= 0) return OFFER_OPEN_LINE;
  if (inBag) return `This piece is in your bag. ${offerNext(bag.totalItems)}.`;
  const { adds } = addsEffect(bag, [price]);
  if (adds <= 0) return "Free with what is in your bag.";
  /* With two in the bag a cheaper third takes the free place, and one she had
     for nothing is paid: that is said, since the button names its own price. */
  if (bag.totalItems % 2 === 0) return `${offerNow(bag.totalItems)} in your bag. ${offerNext(bag.totalItems)}.${adds > price ? ` This one adds ${inr(adds)} to your total.` : ""}`;
  return `Your total goes up by ${inr(adds)}, not ${inr(price)}: the lower-priced piece is free.`;
};

/** The bag suggestion's heading: what the next piece does. Empty while the next one is one to pay for. */
export const nextPieceLine = (totalItems: number, upTo = 0): string => (totalItems % 2 ? offerNext(totalItems, upTo) : "");

/** "Earrings" stays; "Necklaces" names one necklace: a row holds one piece. */
export const oneOf = (category: string): string =>
  ({ Necklaces: "Necklace", Bracelets: "Bracelet", Rings: "Ring", Anklets: "Anklet" })[category] ?? category;
