import { describe, expect, it } from "vitest";
import { CHAIN_GIFT, offerMilestoneStates, qualifiesForChain } from "./giftOffer";
import { discountedSubtotal, resolveCartDiscount } from "./promo";

describe("free chain eligibility", () => {
  it("requires a purchase of ₹5,000 or more", () => {
    expect(qualifiesForChain(4999)).toBe(false);
    expect(qualifiesForChain(5000)).toBe(true);
    expect(qualifiesForChain(5001)).toBe(true);
    expect(qualifiesForChain(Number.NaN)).toBe(false);
  });
  it("values the free chain at ₹1,000", () => {
    expect(CHAIN_GIFT.worth).toBe(1000);
  });
  it("uses the discounted goods total, not the original price", () => {
    const discount = resolveCartDiscount({ totalItems: 3, promoCode: null });
    expect(qualifiesForChain(discountedSubtotal(6000, discount))).toBe(false);
    expect(qualifiesForChain(discountedSubtotal(6250, discount))).toBe(true);
  });
  it("does not turn the gift into another quantity discount", () => {
    expect(offerMilestoneStates(1, 5000)).toEqual([false, false, true]);
    expect(offerMilestoneStates(3, 4999)).toEqual([true, true, false]);
    expect(resolveCartDiscount({ totalItems: 3, promoCode: null }).rate).toBe(0.2);
  });
  it("does not earn gifts on pre-orders", () => {
    expect(offerMilestoneStates(3, 5000, true)).toEqual([false, false, false]);
  });
});