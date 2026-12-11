import { useCart } from "@/contexts/CartContext";
import { pdpOfferStatus, discountedSubtotal, resolveCartDiscount } from "@/lib/promo";
import OfferMilestones from "./OfferMilestones";
import { OFFER_OPEN_LINE } from "./renew";
import { usePromoCode } from "./usePromoCode";

// The shared track adds a spend-based gift without changing the bag's coupon.
const PdpOfferTracker = ({ price, preorder = false, className = "mt-6" }: { price: number; preorder?: boolean; className?: string }) => {
  const { totalItems, subtotal, setDrawerOpen } = useCart();
  const promoCode = usePromoCode();
  if (!(price > 0)) return null;
  const now = resolveCartDiscount({ totalItems, promoCode });
  /* A typed code keeps promo.ts's own sentence about what it is worth. */
  const line = preorder
    ? "This offer is for in-stock pieces, not pre-orders."
    : now.rate > 0 && !now.automatic
      ? pdpOfferStatus({ subtotal: 0, totalItems: 0, promoCode }, price)
      : totalItems > 0
        ? "Mix any pieces. No code needed."
        : OFFER_OPEN_LINE;
  const bagHasPieces = totalItems > 0;
  const goodsTotal = discountedSubtotal(subtotal, now);

  return (
    <section className={`rn-panel ${className}`.trim()} aria-label="Buy more, save more" data-offer-ladder data-state={totalItems}>
      <div className="rn-panel__head">
        <p className="nc-label">Buy more, save more</p>
        {bagHasPieces && !preorder && (
          <button type="button" onClick={() => setDrawerOpen(true)} className="nc-small nc-link nc-link--ink nc-tap shrink-0">
            View bag
          </button>
        )}
      </div>
      <OfferMilestones totalItems={totalItems} goodsTotal={goodsTotal} price={price} muted={preorder} />
      {/* Always in the page, so a screen reader hears each new state. */}
      <p key={line} className="nc-small rn-offer__line rn-tick-in" aria-live="polite">
        {line}
      </p>
    </section>
  );
};

export default PdpOfferTracker;
