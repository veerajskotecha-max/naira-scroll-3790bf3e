/*
  The shop's one offer, and the one place where it is set: the code the
  checkout takes it by, which pieces are free, and the words a shopper reads.
  Every sum is worked out from `freeOf` in lib/promo.ts, and every page takes
  its words from here.

  The owner, 30 Dec 2026: "buy 1 get 1 of same value or below, this works for
  all", "if you buy 3 you get the same price 4th too". So one of every two
  pieces in the bag is free, and it is always those that cost least: with two
  pieces the cheaper one, with four the two cheapest. With three it is one, and
  a fourth is free then, up to the price of the cheapest she pays for.

  B1G1 is a "buy 1, get 1" code in Shopify over the five kinds of jewellery on
  both sides. Fastrr, which owns the payment page, takes one code per order and
  ignores Shopify's automatic discounts (lib/fastrr.ts). Both count exactly as
  `freeOf` does: Shopify's own sums, and eleven bags in Fastrr's own window on
  30 Dec 2026 (one to seven pieces, two of one piece, other colours of it, with
  the free chain and without). Fastrr counts no more of a piece than are in
  stock; the bag never holds more than that either.

  To change the offer, change it in Shopify and here together, and never let
  the bag promise more than the checkout gives.
*/
export const THE_OFFER = {
  code: "B1G1",
  /** From so many pieces on. */
  minQuantity: 2,
  /** What it takes off two pieces of one price, the most it can be. */
  rate: 0.5,
} as const;

type Priced = { price: number; quantity?: number };
const many = (line: Priced) => (line.price > 0 ? Math.max(0, line.quantity ?? 1) : 0);
const count = (lines: readonly Priced[]) => lines.reduce((n, line) => n + many(line), 0);

/** How many of so many pieces are free: one of every two. */
export const freeCount = (pieces: number) => Math.floor(Math.max(0, pieces) / 2);

/** How many of each line are free, and what they come to together: always the ones that cost least, and of two at one price the one put in last. */
export const freeOf = (lines: readonly Priced[]): { free: number[]; off: number } => {
  const free = lines.map(() => 0);
  let left = freeCount(count(lines));
  let off = 0;
  const cheapest = lines.map((_, i) => i).sort((a, b) => lines[a].price - lines[b].price || b - a);
  for (const i of cheapest) {
    free[i] = Math.min(left, many(lines[i]));
    left -= free[i];
    off += free[i] * lines[i].price;
  }
  return { free, off };
};

/** Up to what price one more piece costs nothing: the cheapest she pays for, if she has one, three or five. 0 when the next one is one to pay for. */
export const freeUpTo = (lines: readonly Priced[]): number => {
  if (count(lines) % 2 === 0) return 0;
  const { free } = freeOf(lines);
  return Math.min(...lines.filter((line, i) => many(line) > free[i]).map((line) => line.price));
};

export const OFFER_WORDS = {
  /** Its name, alone on a line. */
  name: "Buy 1, get 1 free",
  /** Under the name: what is free, and on what. */
  how: "On every piece. The free one costs the same or less.",
  /** Where there is room for one line only. */
  line: "Buy 1, get 1 free on every piece",
  /** Of two pieces, and of four: on the tickets of a piece's page. */
  two: "The second one is free, of the same price or less.",
  four: "Buy 3, and a 4th of the same price or less is free.",
  /** With one, three or five pieces: what the next one brings. True of every piece there is. */
  odd: "Add one more: the lower-priced one is free",
  /** With two pieces or four: the free ones are hers, and it goes on. */
  even: "Buy 1 more, get 1 more free",
} as const;

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/**
 * What the offer makes of two pieces and of four, beside one of this price: what
 * they come to at most, and what that saves at most, by `freeOf`. The others
 * cost the same as it or less; dearer ones cost more.
 */
export const offerTickets = (price: number) =>
  ([[2, "Buy 1 get 1", OFFER_WORDS.two], [4, "Buy 2 get 2", OFFER_WORDS.four]] as const).map(([pieces, name, say]) => {
    const { off } = freeOf([{ price, quantity: pieces }]);
    return { name, pieces, pay: price * pieces - off, saves: off, say };
  });

/** Whether so many pieces have the offer. */
export const hasOffer = (pieces: number) => pieces >= THE_OFFER.minQuantity;

/** What the next piece brings, by how many are in the bag and, where it is known, up to what price it costs nothing (`freeUpTo`). */
export const offerNext = (pieces: number, upTo = 0): string =>
  pieces <= 0 ? OFFER_WORDS.how : pieces % 2 === 0 ? OFFER_WORDS.even : upTo > 0 ? `Add one more, free up to ${rupees(upTo)}` : OFFER_WORDS.odd;

/** What it has made of so many: "1 piece free", "2 pieces free". */
export const offerNow = (pieces: number): string => (freeCount(pieces) === 1 ? "1 piece free" : `${freeCount(pieces)} pieces free`);

/** The line over pieces that are ticked together on a page: the offer's name until they have it, then how many are free. `pieces` with those already in the bag; 0 when none is ticked. */
export const offerHead = (pieces: number): string => (hasOffer(pieces) ? offerNow(pieces) : OFFER_WORDS.name);
