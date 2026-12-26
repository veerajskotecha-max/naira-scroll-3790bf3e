import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatDeliveryDate } from "@/lib/serviceability";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { Cross, Cut, linesOf, Price } from "./bits";
import { calm } from "./film";
import { Fits } from "./Fit";
import { dayFor, usePin } from "./Pin";
import { nextRate, percent, rupees, sumOf } from "./sums";
import type { Cart, Piece } from "./types";
import { useOver } from "./useOver";
import { allOf } from "./Wear";

/** The free chain: its name, and the shop's photograph of it, cut out. */
export type Gift = { name: string; photo: string };

/*
  The bag: every piece at its own price, one line for what the offer takes off,
  one total, one button. Between them the one next step there is, a piece that
  makes the offer better.
*/
const Bag = ({ open, onClose, cart, ideas, chain, onFit, onOpen, onCheckout, note }: {
  open: boolean;
  onClose: () => void;
  cart: Cart;
  /** What goes with it, best first; pieces already in the bag are left out here. */
  ideas: Piece[];
  chain: Gift;
  onFit: (piece: Piece) => void;
  onOpen: (piece: Piece) => void;
  onCheckout?: () => void;
  note?: ReactNode;
}) => {
  const [here, setHere] = useState(false);
  const [asked, setAsked] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shut = useRef<HTMLButtonElement>(null);
  const day = dayFor(usePin());
  /* A second tap of the same finger must not land on what has come to stand under it. */
  const free = useRef(0);
  useEffect(() => {
    if (open) {
      free.current = performance.now() + 420;
      setAsked(false);
      return setHere(true);
    }
    const t = window.setTimeout(() => setHere(false), calm() ? 0 : 260);
    return () => clearTimeout(t);
  }, [open]);
  useOver(here && open, box, onClose);
  if (!here) return null;

  const lines = cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity }));
  const sum = sumOf(lines);
  const held = new Set(cart.lines.map((l) => l.piece.handle));
  const rate = nextRate(sum.pieces);
  const others = ideas.filter((p) => !held.has(p.handle));
  /* Once no further piece makes the offer better there is the free chain: then only pieces are shown that bring it by themselves. */
  const bring = rate === null && !sum.chain ? others.filter((p) => p.price >= sum.chainShort) : [];
  const offers = (bring.length ? bring : others).slice(0, 8);
  /* Its name is never broken in two. */
  const gift = chain.name.replace(/ /g, "\u00a0");

  const remove = (piece: Piece, row: HTMLElement) => {
    free.current = performance.now() + 420;
    /* The focus must not fall out of the bag with the row. */
    shut.current?.focus({ preventScroll: true });
    if (calm()) return cart.remove(piece.handle);
    row.style.overflow = "hidden";
    row.animate([{ height: `${row.offsetHeight}px`, opacity: 1 }, { opacity: 0, offset: 0.5 }, { height: "0px", opacity: 0 }], { duration: 280, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = () => cart.remove(piece.handle);
  };

  return (
    <div
      ref={box}
      className="ca-over"
      data-going={!open || undefined}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Your bag"
      onClickCapture={(e) => {
        if (performance.now() < free.current && !(e.target as Element).closest(".ca-x")) e.stopPropagation();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ca-sheet ca-bag">
        <header>
          <h2 className="ca-h">Your bag</h2>
          <button ref={shut} type="button" className="ca-x" onClick={onClose} aria-label="Close your bag">
            <Cross />
          </button>
        </header>
        <div className="ca-bag__scroll">
          {!sum.pieces && <p className="ca-bag__none">There is nothing in it yet.</p>}
          <ul className="ca-bag__rows" aria-label="In your bag">
            {cart.lines.map(({ piece: p, quantity }) => {
              const { name, metal, under } = linesOf(p);
              return (
                <li key={p.handle}>
                  <div>
                    <button type="button" onClick={() => onOpen(p)} disabled={!p.jewel} aria-label={`Open ${p.name}`}>
                      <Cut piece={p} small />
                    </button>
                    <div>
                      <b>{metal ? `${name}, ${metal}` : name}</b>
                      <small>{p.check ? <Fits piece={p} onFit={() => onFit(p)} /> : under}</small>
                      <button type="button" className="ca-link" onClick={(e) => remove(p, e.currentTarget.closest("li")!)} aria-label={`Remove ${p.name}`}>
                        Remove
                      </button>
                    </div>
                    <span className="ca-price">
                      <Price piece={p} many={quantity} />
                      {quantity > 1 && <small>{quantity} of them</small>}
                    </span>
                  </div>
                </li>
              );
            })}
            {sum.chain && (
              <li key="chain">
                <div>
                  <span className="ca-cut">
                    <img src={chain.photo} alt="" data-in="" className="ca-pic" />
                  </span>
                  <div>
                    <b>{chain.name}</b>
                    <small>Our gift from {rupees(CHAIN_GIFT.minimum)}</small>
                  </div>
                  <span className="ca-price">
                    Free
                    <s>{rupees(CHAIN_GIFT.worth)}</s>
                  </span>
                </div>
              </li>
            )}
          </ul>
          {offers.length > 0 && (
            <section className="ca-next" aria-label="Pieces that go with it">
              <h3>
                {rate !== null && sum.pieces > 0
                  ? `Add one more, extra ${percent(rate)} off ${allOf(sum.pieces + 1)}`
                  : bring.length
                    ? `Add one of these, and a ${gift} worth ${rupees(CHAIN_GIFT.worth)} is free`
                    : sum.pieces && !sum.chain
                      ? `From ${rupees(CHAIN_GIFT.minimum)}, a ${gift} worth ${rupees(CHAIN_GIFT.worth)} is free`
                      : sum.pieces
                        ? "Goes with them"
                        : "A few to start with"}
              </h3>
              <ul key={sum.pieces} tabIndex={0} aria-label="Swipe for more">
                {offers.map((p) => (
                  <li key={p.handle}>
                    <button
                      type="button"
                      onClick={() => {
                        free.current = performance.now() + 420;
                        navigator.vibrate?.(8);
                        cart.add([p]);
                      }}
                      aria-label={`Add ${p.name}, ${rupees(p.price)}`}
                    >
                      <Cut piece={p} small loading="lazy" />
                      <b>{linesOf(p).name}</b>
                      <span>{rupees(p.price)}</span>
                      <u>Add</u>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        {sum.pieces > 0 && (
          <footer>
            <div className="ca-sum" aria-live="polite">
              {sum.rate > 0 && (
                <p>
                  <span>
                    Extra {percent(sum.rate)} off {allOf(sum.pieces)}
                  </span>
                  <span>−{rupees(sum.off)}</span>
                </p>
              )}
              <p className="ca-sum__total">
                <span>
                  Total <small>with free delivery{day && ` by ${formatDeliveryDate(day.by)}`}</small>
                </span>
                <span>{rupees(sum.total)}</span>
              </p>
              <p className="ca-small">
                <span>Paid online, extra 5% off</span>
                <span>{rupees(sum.online)}</span>
              </p>
            </div>
            <p className="ca-trust">
              <span>
                <i aria-hidden="true">★</i> <span className="ca-sr">The shop is rated </span>
                {SHOP_RATING}/5 · trusted by {clientsLabel}
                <span> customers</span>
              </span>
              <span>UPI, cards, COD</span>
            </p>
            <button
              type="button"
              className="ca-buy"
              onClick={() => {
                setAsked(true);
                onCheckout?.();
              }}
            >
              Checkout
            </button>
            {asked && note && (
              <p className="ca-small" role="status">
                {note}
              </p>
            )}
          </footer>
        )}
      </div>
    </div>
  );
};

export default Bag;
