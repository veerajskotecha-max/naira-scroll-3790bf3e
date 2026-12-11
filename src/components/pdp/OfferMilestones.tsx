import { percent, rupees } from "@/components/clean";
import { QUANTITY_OFFERS, pieceAtRung } from "@/lib/promo";
import { CHAIN_GIFT, milestonePosition, offerMilestoneProgress, offerMilestoneStates } from "@/lib/giftOffer";

type Props = { totalItems: number; goodsTotal: number; price?: number; muted?: boolean; compact?: boolean };

const OfferMilestones = ({ totalItems, goodsTotal, price, muted = false, compact = false }: Props) => {
  const reached = offerMilestoneStates(totalItems, goodsTotal, muted);
  const progress = offerMilestoneProgress(totalItems, goodsTotal, muted);
  const currentQuantity = reached.slice(0, QUANTITY_OFFERS.length).lastIndexOf(true);
  return (
    <div className="rn-milestones" data-compact={compact ? "" : undefined}>
      <div className="rn-milestones__track" aria-hidden="true">
        <span style={{ width: `${progress * 100}%` }} />
        {reached.map((earned, index) => (
          <i key={index} style={{ left: `${milestonePosition(index) * 100}%` }} data-reached={earned ? "" : undefined} />
        ))}
      </div>
      <ul className="rn-milestones__rungs">
        {QUANTITY_OFFERS.map((offer, index) => (
          <li key={offer.code} data-rung={offer.minQuantity} data-reached={reached[index] ? "" : undefined} data-current={index === currentQuantity ? "" : undefined}>
            <span className="rn-milestones__name">Buy {offer.minQuantity}</span>
            <span className="rn-milestones__rate">Extra {percent(offer.rate)} off</span>
            {!muted && price !== undefined && <span className="rn-milestones__detail">{rupees(pieceAtRung(price, offer))} each</span>}
            {reached[index] && <span className="nc-sr">, earned in your bag</span>}
          </li>
        ))}
        <li data-chain-gift data-reached={reached[reached.length - 1] ? "" : undefined}>
          <span className="rn-milestones__name">{rupees(CHAIN_GIFT.minimum)}+</span>
          <span className="rn-milestones__rate" title="Toggle Link Chain">Free chain<span className="nc-sr"> — Toggle Link Chain</span></span>
          <span className="rn-milestones__detail">Worth {rupees(CHAIN_GIFT.worth)}</span>
          <span className="rn-milestones__detail">After discounts</span>
          {reached[reached.length - 1] && <span className="nc-sr">, eligible in your bag</span>}
        </li>
      </ul>
    </div>
  );
};

export default OfferMilestones;