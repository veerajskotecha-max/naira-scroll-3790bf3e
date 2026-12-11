import OfferMilestones from "@/components/pdp/OfferMilestones";

// Gift spend and quantity discounts stay independent, even on the same track.
const BagOffer = ({ totalItems, goodsTotal = 0 }: { totalItems: number; goodsTotal?: number }) => {
  return (
    <div data-ladder className="shrink-0">
      <OfferMilestones totalItems={totalItems} goodsTotal={goodsTotal} compact />
    </div>
  );
};

export default BagOffer;
