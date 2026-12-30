import { describe, expect, it } from "vitest";
import { discountedCartLines } from "./cartPricing";
import { discountedSubtotal, resolveCartDiscount } from "./promo";

/* Worked out by hand from the offer (lib/theOffer.ts): of every two pieces in
   the bag one is free, always the ones that cost least. The free ones come to
   nothing, the others to their own price. */
type Lines = ReadonlyArray<{ price: number; quantity: number }>;
const offerOn = (lines: Lines, promoCode?: string) => resolveCartDiscount({ totalItems: lines.reduce((n, line) => n + line.quantity, 0), promoCode, lines });
const priced = (lines: Lines, promoCode?: string) => discountedCartLines(lines, offerOn(lines, promoCode));
const totalOf = (prices: Array<{ total: number }>) => prices.reduce((sum, price) => sum + price.total, 0);
const goods = (lines: Lines) => lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

describe("individual bag offer prices", () => {
  const pieces = [4299, 2699, 1799, 3199, 2299].map((price) => ({ price, quantity: 1 }));

  it("leaves a single piece at its original price without an offer", () => {
    expect(priced(pieces.slice(0, 1))).toEqual([{ total: 4299, unit: 4299 }]);
  });

  it.each([
    ["two: the 2,699 is free", [4299, 0], 4299],
    ["three: the 1,799 is free", [4299, 2699, 0], 6998],
    ["four: the 1,799 and the 2,699", [4299, 0, 0, 3199], 7498],
    ["five: the 1,799 and the 2,299", [4299, 2699, 0, 3199, 0], 10197],
  ])("makes the free pieces nothing and leaves the others at their price, and the lines come to exactly the bag's total: %s", (_what, totals, bag) => {
    const lines = pieces.slice(0, totals.length);
    const prices = priced(lines);
    expect(prices).toEqual(totals.map((total) => ({ total, unit: total })));
    expect(totalOf(prices)).toBe(bag);
    expect(discountedSubtotal(goods(lines), offerOn(lines))).toBe(bag);
  });

  it("of pieces at one price makes the ones put in last free", () => {
    /* Three of 1,799, one of them free: 3,598 to pay. */
    expect(priced(Array.from({ length: 3 }, () => ({ price: 1799, quantity: 1 }))).map((price) => price.total)).toEqual([1799, 1799, 0]);
  });

  it("counts multiple quantities of one variant toward the offer and shows its per-piece price", () => {
    /* One of the two is free, so the line comes to 2,199 and each of them to half of it. */
    expect(priced([{ price: 2199, quantity: 2 }])).toEqual([{ total: 2199, unit: 1099.5 }]);
    /* Of three pieces the 1,599 is free, and the two of 2,199 are paid. */
    expect(priced([{ price: 2199, quantity: 2 }, { price: 1599, quantity: 1 }])).toEqual([{ total: 4398, unit: 2199 }, { total: 0, unit: 0 }]);
  });

  /* A discount worked out from the number of pieces alone is a share of the
     bag's sum, for every line the same. Rounding each line on its own would
     quote a sum the bag does not charge: four of ₹1,799 at half are ₹900 each,
     ₹3,600, in a bag of ₹3,598. */
  it("with only the number of pieces known, shares the sum out to exactly the bag's total", () => {
    const four = Array.from({ length: 4 }, () => ({ price: 1799, quantity: 1 }));
    expect(discountedCartLines(four, resolveCartDiscount({ totalItems: 4 })).map((price) => price.total)).toEqual([900, 900, 899, 899]);
    /* One of three is free, a third off: 1,199.33 each, and 3,598 together. */
    expect(discountedCartLines(four.slice(0, 3), resolveCartDiscount({ totalItems: 3 })).map((price) => price.total)).toEqual([1200, 1199, 1199]);
  });

  /* A code of an ended offer, typed or kept from an earlier visit, lowers no price. */
  it("gives one piece nothing for a code of an ended offer, and two no more than the offer", () => {
    for (const code of ["NAIRA10", "FRIENDSANDFAMILY", "BUY2", "BUY3"]) {
      expect(priced(pieces.slice(0, 1), code)).toEqual([{ total: 4299, unit: 4299 }]);
      expect(priced(pieces.slice(0, 2), code)).toEqual([{ total: 4299, unit: 4299 }, { total: 0, unit: 0 }]);
    }
  });
});
