import { useLook } from "@/lib/look";
import { OFFER_WORDS } from "@/lib/theOffer";
import Gem from "./Gem";

/*
  The shop's one offer (lib/theOffer.ts), in all the looks of lib/look.ts: one
  quiet line above the grid, with the sage it keeps everywhere else in the
  look (gold stays the saving on a price).
*/
const OfferKey = ({ className = "" }: { className?: string }) => {
  /* In "Showpiece" its mark is a stone, elsewhere a plain square of its colour. */
  const stones = useLook() === "c";
  return (
    <p className={`lk-offerkey ${className}`.trim()}>
      <span>
        {stones ? <Gem kind="stone" fill="var(--lk-more)" size={8} /> : <i data-code="more" aria-hidden="true" />}
        {OFFER_WORDS.line}
      </span>
    </p>
  );
};

export default OfferKey;
