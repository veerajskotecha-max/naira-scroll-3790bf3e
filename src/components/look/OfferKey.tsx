import { percent, rupees } from "@/components/clean";
import { QUANTITY_OFFERS } from "@/lib/promo";
import { CHAIN_GIFT } from "@/lib/giftOffer";

/*
  PREVIEW ONLY (lib/look.ts). The shop's two standing offers in one quiet line
  above the grid, each with the colour it keeps everywhere else in the look:
  sage for buying more, blush for the gift (gold stays the saving on a price).
  Every number is the shop's own (promo.ts, giftOffer.ts).
*/
const OfferKey = ({ className = "" }: { className?: string }) => (
  <p className={`lk-offerkey ${className}`.trim()}>
    <span>
      <i data-code="more" aria-hidden="true" />
      {QUANTITY_OFFERS.map((offer) => `Buy ${offer.minQuantity}, extra ${percent(offer.rate)} off`).join(" · ")}
    </span>
    <span>
      <i data-code="gift" aria-hidden="true" />
      Free chain on {rupees(CHAIN_GIFT.minimum)}+
    </span>
  </p>
);

export default OfferKey;
