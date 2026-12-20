import { useEffect, useRef, useState, type CSSProperties } from "react";
import { percent, rupees } from "@/components/clean";
import { useCart } from "@/contexts/CartContext";
import { CHAIN_GIFT, milestonePosition, offerMilestoneProgress, offerMilestoneStates } from "@/lib/giftOffer";
import { PROMO_EVENT, discountedSubtotal, getPromoCode, ladderHeadline, resolveCartDiscount } from "@/lib/promo";
import { sparkle } from "@/lib/showMotion";

/*
  PREVIEW ONLY (look "c", lib/look.ts). The offer dock: once a piece is in
  the bag, a slim bar at the foot of the shop says what the bag has earned and
  what the next piece would earn, so Add can leave the shopper in the grid
  (the bag no longer opens over it; "View bag" is one tap away here).

  Its numbers are the bag's. The steps are the bag's (giftOffer.ts), the
  sentence is the bag's own (promo.ts `ladderHeadline`), and the total is the
  bag's total after its one discount, the same resolver the checkout is
  handed. It adds one sum of its own, from those numbers: how far that total
  is from the free chain, said in rupees and shown on the line (once every
  piece step is earned, the line runs on toward the gift as the total nears
  it, where the bag's own line waits at the last step). The colours are the
  look's: sage for buying more, blush for the gift.

  It always says two things on two lines (what the bag has, then the next
  thing within reach) over the bag's total, so the bar keeps one height as
  the bag grows.

  Each step is a setting on the bar's line: empty until it is earned, then
  set with its stone. A step earned a moment ago is marked once, with a few
  small sparks.
*/
const OfferDock = () => {
  const { totalItems, subtotal, isDrawerOpen, setDrawerOpen } = useCart();
  const [promoCode, setPromoCode] = useState<string | null>(() => getPromoCode());
  useEffect(() => {
    const read = () => setPromoCode(getPromoCode());
    window.addEventListener(PROMO_EVENT, read);
    return () => window.removeEventListener(PROMO_EVENT, read);
  }, []);

  const discount = resolveCartDiscount({ totalItems, promoCode });
  const goodsTotal = discountedSubtotal(subtotal, discount);
  const reached = offerMilestoneStates(totalItems, goodsTotal);
  const progress = offerMilestoneProgress(totalItems, goodsTotal);
  const earned = reached.filter(Boolean).length;
  const chain = reached[reached.length - 1];
  /* The bag's sentence has two halves when a better step is in reach ("10% off
     your bag · a third piece makes it 20%"): each is given its own line. With
     one piece it is only the step to come ("A second piece takes 10% off your
     bag"), so the first line counts the bag instead. */
  const [first = "", second] = ladderHeadline(totalItems, discount.rate).split(" · ");
  const counted = `${totalItems} ${totalItems === 1 ? "piece" : "pieces"} in your bag`;
  let has = first || (discount.rate > 0 ? `${percent(discount.rate)} off your bag` : counted);
  let next: string | null = null;
  if (second) next = second.charAt(0).toUpperCase() + second.slice(1);
  else if (first && discount.rate === 0) {
    has = counted;
    next = first.replace(/ your bag$/, "");
  }
  /* With no better step to name, the second line is the gift: how far the
     bag's total is from it, or that it is earned. */
  const short = Math.max(0, Math.ceil(CHAIN_GIFT.minimum - goodsTotal));
  /* The line. Once every piece step is earned it runs on from the last of
     them toward the gift, as far as the total has come toward it. */
  const pieceSteps = reached.length - 1;
  const lastPiece = milestonePosition(pieceSteps - 1);
  const fill =
    !chain && pieceSteps > 0 && reached.slice(0, pieceSteps).every(Boolean)
      ? lastPiece + (milestonePosition(pieceSteps) - lastPiece) * Math.min(1, Math.max(0, goodsTotal / CHAIN_GIFT.minimum))
      : progress;
  const open = totalItems > 0 && !isDrawerOpen;

  /* The diamonds fly from the step just earned, never on arrival at the page. */
  const trackRef = useRef<HTMLDivElement>(null);
  const before = useRef<boolean[] | null>(null);
  useEffect(() => {
    const was = before.current;
    before.current = reached;
    if (!was || !open) return;
    const fresh = reached.findIndex((now, i) => now && !was[i]);
    if (fresh < 0) return;
    const gift = fresh === reached.length - 1;
    const mark = trackRef.current?.querySelectorAll("i")[fresh] ?? null;
    const later = window.setTimeout(() => sparkle(mark, gift ? ["#FFBDA8", "#D98C73", "#C99A4C"] : ["#5F8279", "#99B4AF", "#C99A4C"]), 520);
    return () => window.clearTimeout(later);
    // The steps as one word: a new array each render must not replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reached.join(), open]);

  return (
    <>
      {/* Room at the foot of the page, so the dock never covers its last line. */}
      {totalItems > 0 && <div aria-hidden="true" className="h-[92px]" />}
      <div className="sp-dock" data-open={open ? "" : undefined} data-offer-dock="" aria-hidden={!open}>
        <div ref={trackRef} className="sp-dock__track" aria-hidden="true" style={{ ["--p" as string]: fill } as CSSProperties}>
          <span />
          {reached.map((done, i) => (
            <i
              key={i}
              style={{ left: `${milestonePosition(i) * 100}%` }}
              data-reached={done ? "" : undefined}
              data-gift={i === reached.length - 1 ? "" : undefined}
            />
          ))}
        </div>
        <div className="sp-dock__row">
          <div className="sp-dock__say" role="status" aria-live="polite">
            <p key={`${has}|${next ?? short}`} className="sp-dock__head">
              {has}
              <span>{next ?? (chain ? <b data-gift="">Free chain earned</b> : `${rupees(short)} more for the free chain`)}</span>
            </p>
            <p key={`${earned}-${goodsTotal}`} className="sp-dock__sub">
              Bag {rupees(goodsTotal)}
              {next ? (
                <> · {chain ? <b data-gift="">Free chain earned</b> : <>Free chain on {rupees(CHAIN_GIFT.minimum)}+</>}</>
              ) : discount.rate > 0 ? (
                " after discounts"
              ) : null}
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
