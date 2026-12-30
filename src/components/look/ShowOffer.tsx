import { useMemo } from "react";
import { useCart } from "@/contexts/CartContext";
import type { JewelPiece } from "@/data/jewellery";
import ShowStack from "@/components/look/ShowStack";
import { OFFER_OPEN_LINE } from "@/components/pdp/renew";
import { usePromoCode } from "@/components/pdp/usePromoCode";
import { pdpOfferStatus, resolveCartDiscount } from "@/lib/promo";
import { stackUnits, type StackMark } from "@/lib/showBag";
import { OFFER_WORDS } from "@/lib/theOffer";

/*
  Look "c", "Showpiece" (lib/look.ts). The offer on a piece's page, under its
  own name (lib/theOffer): the same row of settings the bag draws
  (look/ShowStack), with no box round it. The pieces already in the bag are
  set in it in their own colours; the piece on this page waits in the next
  open setting, and each step says what this piece would cost there, by the
  bag's own resolver.
*/
type Props = {
  /** This piece's handle: a piece already in the bag does not wait in the row. */
  handle: string;
  /** This piece as chosen (its metal or stone), as the row draws it. */
  mark: StackMark;
  /** This piece's price as chosen. */
  price: number;
  /** A pre-order choice earns no step. */
  preorder?: boolean;
  /** The catalogue, for the colours of the pieces in the bag. */
  catalogue: JewelPiece[];
  className?: string;
};

const ShowOffer = ({ handle, mark, price, preorder = false, catalogue, className = "mt-6" }: Props) => {
  const { items, totalItems, setDrawerOpen } = useCart();
  const promoCode = usePromoCode();
  const byHandle = useMemo(() => new Map(catalogue.map((piece) => [piece.handle, piece])), [catalogue]);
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
  const inBag = items.some((item) => item.id === handle);

  return (
    <section className={`sp-offer ${className}`.trim()} aria-label="Offer" data-offer-ladder data-state={totalItems}>
      <div className="sp-offer__head">
        <p className="nc-label">{OFFER_WORDS.name}</p>
        {totalItems > 0 && !preorder && (
          <button type="button" onClick={() => setDrawerOpen(true)} className="nc-small nc-link nc-link--ink nc-tap shrink-0">
            View bag
          </button>
        )}
      </div>
      <ShowStack
        place="page"
        units={stackUnits(items, byHandle)}
        totalItems={totalItems}
        rate={now.rate}
        ghost={inBag ? null : mark}
        price={price}
        muted={preorder}
      />
      {/* Always in the page, so a screen reader hears each new state. */}
      <p key={line} className="nc-small sp-offer__line rn-tick-in" aria-live="polite">
        {line}
      </p>
    </section>
  );
};

export default ShowOffer;
