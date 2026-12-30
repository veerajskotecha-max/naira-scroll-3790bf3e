import OfferMilestones from "@/components/pdp/OfferMilestones";

const BagOffer = ({ totalItems }: { totalItems: number }) => {
  return (
    <div data-ladder className="shrink-0">
      <OfferMilestones totalItems={totalItems} />
    </div>
  );
};

export default BagOffer;
