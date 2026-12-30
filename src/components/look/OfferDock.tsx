import { useEffect, useState, type CSSProperties } from "react";
import { percent, rupees } from "@/components/clean";
import { useCart } from "@/contexts/CartContext";
import { PROMO_EVENT, QUANTITY_OFFERS, discountedSubtotal, getPromoCode, quantityOfferProgress, resolveCartDiscount, rungPosition } from "@/lib/promo";
import { offerNext, offerNow } from "@/lib/theOffer";

/*
  Look "c", "Showpiece" (lib/look.ts). The offer dock: once a piece is in
  the bag, a slim bar at the foot of the shop says what the bag has earned and
  what the next piece would earn, so Add can leave the shopper in the grid
  (the bag no longer opens over it; "View bag" is one tap away here).

  Its numbers are the bag's: the steps and the rate are promo.ts's, the total
  is the bag's after its one discount, by the same resolver the checkout is
  handed, and the words are the offer's own (lib/theOffer.ts).

  It always says two things on two lines (what the bag has, then what one more
  piece does) over the bag's total, so the bar keeps one height as the bag
  grows.

  Each step is a small square on the bar's line: empty until it is earned,
  then filled.
*/
const OfferDock = () => {
  const { items, totalItems, subtotal, isDrawerOpen, setDrawerOpen } = useCart();
  const [promoCode, setPromoCode] = useState<string | null>(() => getPromoCode());
  useEffect(() => {
    const read = () => setPromoCode(getPromoCode());
    window.addEventListener(PROMO_EVENT, read);
    return () => window.removeEventListener(PROMO_EVENT, read);
  }, []);

  const discount = resolveCartDiscount({ totalItems, promoCode, lines: items });
  const goodsTotal = discountedSubtotal(subtotal, discount);
  const has = discount.rate > 0 ? `${offerNow(totalItems)} in your bag` : `${totalItems} ${totalItems === 1 ? "piece" : "pieces"} in your bag`;
  const open = totalItems > 0 && !isDrawerOpen;

  return (
    <>
      {/* Room at the foot of the page, so the dock never covers its last line. */}
      {totalItems > 0 && <div aria-hidden="true" className="h-[92px]" />}
      <div className="sp-dock" data-open={open ? "" : undefined} data-offer-dock="" aria-hidden={!open}>
        <div className="sp-dock__track" aria-hidden="true" style={{ ["--p" as string]: quantityOfferProgress(totalItems) } as CSSProperties}>
          <span />
          {QUANTITY_OFFERS.map((offer, i) => (
            <i key={offer.code} style={{ left: `${rungPosition(i) * 100}%` }} data-reached={totalItems >= offer.minQuantity ? "" : undefined} />
          ))}
        </div>
        <div className="sp-dock__row">
          <div className="sp-dock__say" role="status" aria-live="polite">
            <p key={`${has}|${offerNext(totalItems)}`} className="sp-dock__head">
              {has}
              <span>{offerNext(totalItems)}</span>
            </p>
            <p key={goodsTotal} className="sp-dock__sub">
              Bag {rupees(goodsTotal)}
              {discount.rate > 0 && " after discounts"}
            </p>
          </div>
          <button type="button" className="sp-dock__open" onClick={() => setDrawerOpen(true)} tabIndex={open ? 0 : -1} aria-label={`View bag, ${totalItems} ${totalItems === 1 ? "piece" : "pieces"}`}>
            VIEW BAG
            <span key={totalItems} aria-hidden="true">
              {totalItems}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};

export default OfferDock;
