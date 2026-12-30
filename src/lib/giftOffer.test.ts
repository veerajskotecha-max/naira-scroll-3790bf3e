import { describe, expect, it } from "vitest";
import calm from "@/data/calm/index.json";
import { CHAIN_GIFT, CHAIN_GIFT_VARIANT_ID, hasGiftLine, offerMilestoneStates, orderEarnsChain, qualifiesForChain } from "./giftOffer";
import { discountedSubtotal, resolveCartDiscount } from "./promo";

/* The owner's number of 30 Dec 2026 ("free toggle link chain wording on 5k
   above purchase"), typed here on purpose: moving the threshold in giftOffer.ts
   alone fails this. */
describe("free chain eligibility", () => {
  const total = (prices: number[]) => discountedSubtotal(prices.reduce((n, p) => n + p, 0), resolveCartDiscount({ totalItems: prices.length, lines: prices.map((price) => ({ price })) }));

  it("requires goods of ₹5,000 or more", () => {
    expect(CHAIN_GIFT.minimum).toBe(5000);
    expect(qualifiesForChain(4999)).toBe(false);
    expect(qualifiesForChain(5000)).toBe(true);
    expect(qualifiesForChain(5001)).toBe(true);
    expect(qualifiesForChain(Number.NaN)).toBe(false);
  });
  it("values the free chain at the price it is sold for", () => {
    expect(CHAIN_GIFT.worth).toBe(calm.pieces.find((p) => p.handle === "toggle-link-chain")!.price);
  });
  it("counts what she pays, the free pieces left out", () => {
    expect(qualifiesForChain(total([4999, 4999]))).toBe(false); // ₹9,998 of goods, ₹4,999 to pay
    expect(qualifiesForChain(total([4299, 1799, 701]))).toBe(true); // ₹6,098
    expect(qualifiesForChain(total([2600, 2400, 2399]))).toBe(true); // ₹5,000
    expect(qualifiesForChain(total([2600, 2399, 2399]))).toBe(false); // ₹4,999
  });
  it("does not turn the gift into another piece offer", () => {
    expect(offerMilestoneStates(1, 5000)).toEqual([false, true]);
    expect(offerMilestoneStates(3, 4999)).toEqual([true, false]);
  });
  it("does not earn gifts on pre-orders", () => {
    expect(offerMilestoneStates(3, 5000, true)).toEqual([false, false]);
  });
});

/* What the checkout hand-off decides (fastrr.ts): the pieces' total after the
   one code the bag hands Fastrr, the gift itself never counted. */
describe("orderEarnsChain: the order handed to the checkout", () => {
  const line = (price: number, quantity = 1, variantId = `gid://shopify/ProductVariant/${price}${quantity}`) => ({ variantId, price, quantity });

  it("earns it with one piece of ₹5,000 and no code", () => {
    expect(orderEarnsChain([line(5000)], null)).toBe(true);
    expect(orderEarnsChain([line(4999)], null)).toBe(false);
  });

  it("counts what the bag's code leaves to pay", () => {
    expect(orderEarnsChain([line(5000), line(4899)], "B1G1")).toBe(true); // the ₹4,899 is free
    expect(orderEarnsChain([line(4999), line(4899)], "B1G1")).toBe(false);
    expect(orderEarnsChain([line(2600), line(2400), line(2399)], "B1G1")).toBe(true); // ₹5,000 to pay
    expect(orderEarnsChain([line(2600), line(2399), line(2398)], "B1G1")).toBe(false); // ₹4,999
  });

  it("counts quantities", () => {
    expect(orderEarnsChain([line(2500, 4)], "B1G1")).toBe(true); // two of four paid: ₹5,000
    expect(orderEarnsChain([line(2499, 4)], "B1G1")).toBe(false); // ₹4,998
    expect(orderEarnsChain([line(2499, 5)], "B1G1")).toBe(true); // three of five: ₹7,497
  });

  /* The gift is ₹0 and must never count towards itself, nor towards a rung. */
  it("never counts the gift line, and knows when the order already carries one", () => {
    const gift = { variantId: `gid://shopify/ProductVariant/${CHAIN_GIFT_VARIANT_ID}`, price: 0, quantity: 1 };
    expect(orderEarnsChain([line(4999), gift], null)).toBe(false);
    expect(hasGiftLine([line(5000), gift])).toBe(true);
    expect(hasGiftLine([line(5000), { ...gift, variantId: CHAIN_GIFT_VARIANT_ID }])).toBe(true);
    expect(hasGiftLine([line(5000)])).toBe(false);
  });
});
