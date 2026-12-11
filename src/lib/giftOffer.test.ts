import { describe, expect, it } from "vitest";
import { CHAIN_GIFT, CHAIN_GIFT_VARIANT_ID, hasGiftLine, offerMilestoneStates, orderEarnsChain, qualifiesForChain } from "./giftOffer";
import { discountedSubtotal, resolveCartDiscount } from "./promo";

/* The owner's numbers of 11 Dec 2026 ("Make it for 4000 and above"), typed
   here on purpose: moving the threshold in giftOffer.ts alone fails this. */
describe("free chain eligibility", () => {
  it("requires goods of ₹4,000 or more", () => {
    expect(qualifiesForChain(3999)).toBe(false);
    expect(qualifiesForChain(4000)).toBe(true);
    expect(qualifiesForChain(4001)).toBe(true);
    expect(qualifiesForChain(Number.NaN)).toBe(false);
  });
  /* The chain sells at ₹999: "worth ₹1,000" named a price it never had. */
  it("values the free chain at its own price, ₹999", () => {
    expect(CHAIN_GIFT.worth).toBe(999);
  });
  it("uses the discounted goods total, not the original price", () => {
    const discount = resolveCartDiscount({ totalItems: 3, promoCode: null });
    expect(qualifiesForChain(discountedSubtotal(4999, discount))).toBe(false); // ₹3,999 after 20%
    expect(qualifiesForChain(discountedSubtotal(5000, discount))).toBe(true); // ₹4,000 after 20%
  });
  it("does not turn the gift into another quantity discount", () => {
    expect(offerMilestoneStates(1, 4000)).toEqual([false, false, true]);
    expect(offerMilestoneStates(3, 3999)).toEqual([true, true, false]);
    expect(resolveCartDiscount({ totalItems: 3, promoCode: null }).rate).toBe(0.2);
  });
  it("does not earn gifts on pre-orders", () => {
    expect(offerMilestoneStates(3, 4000, true)).toEqual([false, false, false]);
  });
});

/* What the checkout hand-off decides (fastrr.ts): the pieces' total after the
   one code the bag hands Fastrr, the gift itself never counted. */
describe("orderEarnsChain: the order handed to the checkout", () => {
  const line = (price: number, quantity = 1, variantId = `gid://shopify/ProductVariant/${price}${quantity}`) => ({ variantId, price, quantity });

  it("earns it with one piece of ₹4,000 and no code", () => {
    expect(orderEarnsChain([line(4000)], null)).toBe(true);
    expect(orderEarnsChain([line(3999)], null)).toBe(false);
  });

  it("counts the bag's code: three pieces at 20% need ₹5,000 before it", () => {
    expect(orderEarnsChain([line(2000), line(2000), line(1000)], "BUY3")).toBe(true); // ₹5,000 → ₹4,000
    expect(orderEarnsChain([line(2000), line(1999), line(1000)], "BUY3")).toBe(false); // ₹4,999 → ₹3,999
    expect(orderEarnsChain([line(2300), line(2200)], "BUY2")).toBe(true); // ₹4,500 → ₹4,050
    expect(orderEarnsChain([line(2200), line(2200)], "BUY2")).toBe(false); // ₹4,400 → ₹3,960
  });

  it("counts quantities", () => {
    expect(orderEarnsChain([line(1299, 4)], "BUY3")).toBe(true); // ₹5,196 → ₹4,157
    expect(orderEarnsChain([line(1299, 3)], "BUY3")).toBe(false); // ₹3,897 → ₹3,118
  });

  /* The gift is ₹0 and must never count towards itself, nor towards a rung. */
  it("never counts the gift line, and knows when the order already carries one", () => {
    const gift = { variantId: `gid://shopify/ProductVariant/${CHAIN_GIFT_VARIANT_ID}`, price: 0, quantity: 1 };
    expect(orderEarnsChain([line(3999), gift], null)).toBe(false);
    expect(hasGiftLine([line(4000), gift])).toBe(true);
    expect(hasGiftLine([line(4000), { ...gift, variantId: CHAIN_GIFT_VARIANT_ID }])).toBe(true);
    expect(hasGiftLine([line(4000)])).toBe(false);
  });
});
