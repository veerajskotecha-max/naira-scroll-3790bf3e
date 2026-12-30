import Tickets from "@/components/calm/Tickets";
import "@/components/calm/calm.css";

/*
  The offers on the bracelets' own pages: the same row of tickets as on the page
  of every other piece (calm/Tickets). What this piece does to her total is said
  by the button (renew `offerLine`), what several come to by the panel they are
  ticked in (baguette/BaguetteStack, PdpBundle).
*/
const PdpOfferTracker = ({ price, preorder = false }: { /** Of the piece, as it is chosen now. */ price: number; /** A pre-order choice does not take part. */ preorder?: boolean }) =>
  preorder ? (
    <p className="nc-small mt-6" data-offer-ladder>
      This offer is for in-stock pieces, not pre-orders.
    </p>
  ) : (
    <div className="ca rn-tickets" data-offer-ladder>
      <Tickets price={price} />
    </div>
  );

export default PdpOfferTracker;
