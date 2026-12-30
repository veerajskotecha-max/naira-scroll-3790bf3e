import { QUANTITY_OFFERS, quantityOfferProgress, rungPosition } from "@/lib/promo";
import { offerNow } from "@/lib/theOffer";

/* The offer in the former bag (cart/BagOffer): a line that fills as the bag
   does, a stop at each rung and the rung's words under its stop. */
const OfferMilestones = ({ totalItems }: { totalItems: number }) => {
  const reached = QUANTITY_OFFERS.map((offer) => totalItems >= offer.minQuantity);
  const current = reached.lastIndexOf(true);
  return (
    <div className="rn-milestones" data-compact="">
      <div className="rn-milestones__track" aria-hidden="true">
        <span style={{ width: `${quantityOfferProgress(totalItems) * 100}%` }} />
        {QUANTITY_OFFERS.map((offer, index) => (
          <i key={offer.code} style={{ left: `${rungPosition(index) * 100}%` }} data-reached={reached[index] ? "" : undefined} />
        ))}
      </div>
      <ul className="rn-milestones__rungs">
        {QUANTITY_OFFERS.map((offer, index) => (
          <li key={offer.code} data-rung={offer.minQuantity} data-reached={reached[index] ? "" : undefined} data-current={index === current ? "" : undefined}>
            <span className="rn-milestones__name">Buy {offer.minQuantity}</span>
            <span className="rn-milestones__rate">{offerNow(offer.minQuantity)}</span>
            {reached[index] && <span className="nc-sr">, earned in your bag</span>}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default OfferMilestones;
