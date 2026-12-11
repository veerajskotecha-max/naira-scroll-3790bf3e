import { QUANTITY_OFFERS } from "@/lib/promo";

export const CHAIN_GIFT = { minimum: 5000, worth: 1000 } as const;

// Gift eligibility is independent of piece count and never changes coupon selection.
export const qualifiesForChain = (goodsTotal: number) =>
  Number.isFinite(goodsTotal) && goodsTotal >= CHAIN_GIFT.minimum;

export const offerMilestoneStates = (totalItems: number, goodsTotal: number, muted = false) => [
  ...QUANTITY_OFFERS.map((offer) => !muted && totalItems >= offer.minQuantity),
  !muted && qualifiesForChain(goodsTotal),
];

export const offerMilestoneProgress = (totalItems: number, goodsTotal: number, muted = false) => {
  const reached = offerMilestoneStates(totalItems, goodsTotal, muted);
  const last = reached.lastIndexOf(true);
  if (last === reached.length - 1) return 1;
  return last >= 0 ? (last + 0.5) / reached.length : !muted && totalItems > 0 ? 0.25 / reached.length : 0;
};

export const milestonePosition = (index: number) => (index + 0.5) / (QUANTITY_OFFERS.length + 1);