import { percent, rupees } from "@/components/clean";
import { QUANTITY_OFFERS } from "@/lib/promo";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { useLook } from "@/lib/look";
import Gem from "./Gem";

/*
  The shop's two standing offers (all the looks of lib/look.ts) in one quiet line
  above the grid, each with the colour it keeps everywhere else in the look:
  sage for buying more, blush for the gift (gold stays the saving on a price).
  Every number is the shop's own (promo.ts, giftOffer.ts).
*/
const OfferKey = ({ className = "" }: { className?: string }) => {
  /* In "Showpiece" each offer's mark is a plain square of its colour. */
  const stones = useLook() === "c";
  return (
    <p className={`lk-offerkey ${className}`.trim()}>
      <span>
        {stones ? <Gem kind="stone" fill="var(--lk-more)" size={8} /> : <i data-code="more" aria-hidden="true" />}
        {QUANTITY_OFFERS.map((offer) => `Buy ${offer.minQuantity}, extra ${percent(offer.rate)} off`).join(" · ")}
      </span>
      <span>
        {stones ? <Gem kind="stone" fill="var(--lk-gift)" size={8} /> : <i data-code="gift" aria-hidden="true" />}
        Free chain on {rupees(CHAIN_GIFT.minimum)}+
      </span>
    </p>
  );
};

export default OfferKey;
