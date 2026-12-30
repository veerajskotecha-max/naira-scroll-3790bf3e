import { describe, expect, it } from "vitest";
import { discountedSubtotal, resolveCartDiscount } from "./promo";
import { freeCount, freeOf, freeUpTo, hasOffer, OFFER_WORDS, offerHead, offerNext, offerNow, offerTickets, THE_OFFER } from "./theOffer";

const sentences = Object.values(OFFER_WORDS);

describe("the shop's one offer", () => {
  /* Typed out here and nowhere else, on purpose: the offer cannot change
     without this failing, the prompt to change the code in Shopify too. */
  it("is Buy 1, get 1 free: B1G1, from two pieces on", () => {
    expect(THE_OFFER).toEqual({ code: "B1G1", minQuantity: 2, rate: 0.5 });
    expect(OFFER_WORDS).toEqual({
      name: "Buy 1, get 1 free",
      how: "On every piece. The free one costs the same or less.",
      line: "Buy 1, get 1 free on every piece",
      two: "The second one is free, of the same price or less.",
      four: "Buy 3, and a 4th of the same price or less is free.",
      odd: "Add one more: the lower-priced one is free",
      even: "Buy 1 more, get 1 more free",
    });
  });
});

/*
  Bags put into Fastrr's own window on 30 Dec 2026 with the code of this offer,
  and what the window took off. Its sums are the ones the shopper pays, so ours
  have to be these, to the rupee.
*/
describe("which pieces are free", () => {
  const P = 2399, Q = 1599, R = 1499, S = 1049, T = 999, C = 1299;
  const CHAIN = 0;
  type Bag = [price: number, quantity: number][];
  const bags: [what: string, bag: Bag, takenOff: number][] = [
    ["two different ones: the cheaper", [[C, 1], [T, 1]], 999],
    ["two of one piece", [[C, 2]], 1299],
    ["three of one piece: one", [[C, 3]], 1299],
    ["four of one piece: two", [[C, 4]], 2598],
    ["two and two", [[Q, 2], [T, 2]], 1998],
    ["two of the dearest and two others: both others", [[P, 2], [R, 1], [T, 1]], 2498],
    ["one and three of the cheapest", [[Q, 1], [T, 3]], 1998],
    ["three of the dearer and one: that one and one of the three", [[Q, 3], [T, 1]], 2598],
    ["six, five of them different: the three cheapest", [[P, 2], [Q, 1], [R, 1], [S, 1], [T, 1]], 3547],
    ["five: two", [[Q, 4], [T, 1]], 2598],
    ["two, two and two: the two cheapest and one of the next", [[P, 2], [Q, 2], [T, 2]], 3597],
    ["four different ones and the free chain", [[P, 1], [Q, 1], [R, 1], [T, 1], [CHAIN, 1]], 2498],
    ["six and the free chain", [[P, 2], [Q, 2], [R, 1], [S, 1], [CHAIN, 1]], 4147],
  ];
  it.each(bags)("%s", (_what, bag, takenOff) => {
    const lines = bag.map(([price, quantity]) => ({ price, quantity }));
    expect(freeOf(lines).off).toBe(takenOff);
    /* And so says the bag, whose total goes to the checkout. */
    const goods = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const pieces = lines.filter((l) => l.price > 0);
    expect(discountedSubtotal(goods, resolveCartDiscount({ totalItems: pieces.reduce((n, l) => n + l.quantity, 0), lines }))).toBe(goods - takenOff);
  });

  it("one alone is not free, nor is there anything free in an empty bag", () => {
    expect(freeOf([{ price: P }])).toEqual({ free: [0], off: 0 });
    expect(freeOf([])).toEqual({ free: [], off: 0 });
  });

  it("says of each line how many of it are free, and of two at one price the one put in last", () => {
    expect(freeOf([{ price: P }, { price: T }]).free).toEqual([0, 1]);
    expect(freeOf([{ price: T }, { price: P }]).free).toEqual([1, 0]);
    expect(freeOf([{ price: C, quantity: 3 }, { price: T, quantity: 1 }]).free).toEqual([1, 1]);
    expect(freeOf([{ price: C }, { price: C }]).free).toEqual([0, 1]);
  });

  /* Whatever is in the bag: half of them, rounded down, and no free one costs more than one that is paid. */
  it("never gives a dearer one away before a cheaper one", () => {
    const prices = [899, 1299, 1299, 1799, 2299, 3199, 4899];
    let seed = 7;
    const any = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let i = 0; i < 400; i++) {
      const lines = Array.from({ length: 1 + any(6) }, () => ({ price: prices[any(prices.length)], quantity: 1 + any(3) }));
      const { free, off } = freeOf(lines);
      const pieces = lines.reduce((n, l) => n + l.quantity, 0);
      expect(free.reduce((n, f) => n + f, 0)).toBe(Math.floor(pieces / 2));
      expect(off).toBe(lines.reduce((sum, l, k) => sum + l.price * free[k], 0));
      const given = lines.filter((_, k) => free[k] > 0).map((l) => l.price);
      const paid = lines.filter((l, k) => l.quantity > free[k]).map((l) => l.price);
      if (given.length) expect(Math.max(...given)).toBeLessThanOrEqual(Math.min(...paid));
    }
  });

  it("the next one costs nothing up to the cheapest she pays for, with one, three or five", () => {
    expect(freeUpTo([])).toBe(0);
    expect(freeUpTo([{ price: P }])).toBe(P);
    expect(freeUpTo([{ price: P }, { price: T }])).toBe(0);
    expect(freeUpTo([{ price: P }, { price: R }, { price: T }])).toBe(R);
    expect(freeUpTo([{ price: C, quantity: 3 }])).toBe(C);
    expect(freeUpTo([{ price: P }, { price: CHAIN }])).toBe(P);
    /* And that is true: one more of that price, or of less, adds nothing. */
    for (const bag of [[P], [P, R, T], [P, P, Q, R, S]]) {
      const pay = (all: number[]) => all.reduce((sum, p) => sum + p, 0) - freeOf(all.map((price) => ({ price }))).off;
      const upTo = freeUpTo(bag.map((price) => ({ price })));
      for (const price of [899, T, upTo]) if (price <= upTo) expect(pay([...bag, price])).toBe(pay(bag));
      expect(pay([...bag, upTo + 100])).toBe(pay(bag) + 100);
    }
  });
});

/* These hold for any offer, so words that do not fit it cannot go out. */
describe("its words", () => {
  it("name no percentage, and nothing at half its price: a piece is free, or it is paid", () => {
    for (const words of sentences) expect(words).not.toMatch(/%|\bhalf\b/i);
  });

  /* The code gives the cheaper one away, never one of her choice. */
  it("say which one is free wherever they say how it works", () => {
    for (const words of [OFFER_WORDS.how, OFFER_WORDS.two, OFFER_WORDS.four]) expect(words).toMatch(/same/);
    for (const words of [OFFER_WORDS.how, OFFER_WORDS.two, OFFER_WORDS.four, OFFER_WORDS.odd]) expect(words).toMatch(/less|lower-priced/);
  });
});

describe("which of them is said when", () => {
  it("one piece is told what the next does, up to what price where that is known; two that it goes on", () => {
    expect([0, 1, 2, 3].map(hasOffer)).toEqual([false, false, true, true]);
    expect(offerNext(0)).toBe(OFFER_WORDS.how);
    expect(offerNext(1)).toBe(OFFER_WORDS.odd);
    expect(offerNext(1, 2299)).toBe("Add one more, free up to ₹2,299");
    expect(offerNext(3, 899)).toBe("Add one more, free up to ₹899");
    for (const pieces of [2, 4, 12]) expect(offerNext(pieces, 2299)).toBe(OFFER_WORDS.even);
  });

  it("counts the free ones", () => {
    expect([0, 1, 2, 3, 4, 7].map(freeCount)).toEqual([0, 0, 1, 1, 2, 3]);
    expect([2, 3, 4, 9].map(offerNow)).toEqual(["1 piece free", "1 piece free", "2 pieces free", "4 pieces free"]);
  });

  it("names the offer until she has it", () => {
    expect([0, 1].map(offerHead)).toEqual([OFFER_WORDS.name, OFFER_WORDS.name]);
    expect([2, 5].map(offerHead)).toEqual(["1 piece free", "2 pieces free"]);
  });
});

describe("the tickets on a piece's page", () => {
  it("say what two of its price and four of it come to, and what that saves", () => {
    expect(offerTickets(2299)).toEqual([
      { name: "Buy 1 get 1", pieces: 2, pay: 2299, saves: 2299, say: OFFER_WORDS.two },
      { name: "Buy 2 get 2", pieces: 4, pay: 4598, saves: 4598, say: OFFER_WORDS.four },
    ]);
  });

  /* "2 pieces for ₹2,299": with this one and any other that costs no more. */
  it("promise no less than the bag then asks for", () => {
    const [two, four] = offerTickets(2299);
    for (const others of [[2299], [1299], [899]]) expect(discountedSubtotal(2299 + others[0], resolveCartDiscount({ totalItems: 2, lines: [2299, ...others].map((price) => ({ price })) }))).toBe(two.pay);
    for (const others of [[2299, 2299, 2299], [2299, 899, 899], [1299, 899, 899]]) {
      const all = [2299, ...others];
      expect(discountedSubtotal(all.reduce((s, p) => s + p, 0), resolveCartDiscount({ totalItems: 4, lines: all.map((price) => ({ price })) }))).toBeLessThanOrEqual(four.pay);
    }
  });
});

/* The offers before it: Buy 2, Buy 3 and Buy 4, NAIRA10 and FRIENDSANDFAMILY. The words of the shop's own code, its comments left out. */
describe("the offers that ended", () => {
  const files = import.meta.glob("../**/*.{ts,tsx,css}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
  const naming = (words: RegExp) =>
    Object.entries(files)
      .filter(([file]) => !/\.test\.tsx?$/.test(file))
      .filter(([, text]) => words.test(text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")))
      .map(([file]) => file.replace(/^\.\.?\//, ""));

  it("reads the whole shop", () => {
    expect(Object.keys(files).length).toBeGreaterThan(300);
    expect(naming(/THE_OFFER/)).toContain("promo.ts");
  });

  it("are named nowhere but on the page that drops their codes", () => {
    expect(naming(/\bBUY[234]\b|NAIRA10|FRIENDS-?AND-?FAMILY/i)).toEqual(["pages/CartCheckoutRedirect.tsx"]);
    expect(naming(/half (?:the )?price|50% off/i)).toEqual([]);
  });

  /* The free chain starts at ₹5,000 (giftOffer.ts); no page may name another sum. */
  it("leave no sum and no rate of their own behind: every step is read from here", () => {
    expect(naming(/minQuantity\s*:\s*\d/)).toEqual(["theOffer.ts"]);
    expect(naming(/₹4,000/)).toEqual([]);
  });
});
