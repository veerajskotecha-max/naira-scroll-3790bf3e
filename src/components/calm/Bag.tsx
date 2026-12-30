import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { PREPAID_RATE } from "@/lib/prepaid";
import { RETURNS } from "@/lib/trust";
import { PROMO_EVENT } from "@/lib/promo";
import { freeCount, OFFER_WORDS, offerHead, offerNext } from "@/lib/theOffer";
import { SHOP_RATING } from "@/lib/trust";
import { Cross, Cut, linesOf, listOf, pageOf, Price, sizedOf, To } from "./bits";
import { calm } from "./film";
import Strip from "./Strip";
import { percent, rupees, sumOf } from "./sums";
import { Tiles } from "./Tile";
import { Pays } from "./Trust";
import type { Cart, Line, Piece } from "./types";
import { useOver } from "./useOver";

/** The free chain: its name, and the shop's photograph of it, cut out. */
export type Gift = { name: string; photo: string };

const Got = () => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
    <path d="M1.8 6.4 4.8 9.2 10.4 2.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

/*
  The two rewards, first of all in the bag, each in one line over a bar that is
  filled as far as the bag has come. One goes by pieces, a part of its bar for
  every two of them, half full with the one that is paid for; the other by
  rupees, those of the total with the offer already taken off, as the checkout
  counts them. Once it is hers it is ticked.
*/
const PAIRS = 6; // no more parts than can be told apart
const FEW = 4; // so many free ones to choose from are enough
const Gains = ({ sum }: { sum: ReturnType<typeof sumOf> }) => {
  const free = freeCount(sum.pieces);
  const full = free > 0 && sum.pieces % 2 === 0;
  const pairs = Math.max(1, Math.ceil(sum.pieces / 2));
  const parts = Math.min(PAIRS, pairs);
  return (
    <ul className="ca-gains" aria-label="Offers">
      <li data-got={full || undefined}>
        <b>
          {offerHead(sum.pieces)} {full && <Got />}
        </b>
        <i aria-hidden="true">
          {Array.from({ length: parts }, (_, i) => (
            <u key={i} style={{ "--to": i < parts - 1 ? 1 : 1 - (pairs * 2 - sum.pieces) / 2 } as CSSProperties} />
          ))}
        </i>
      </li>
      <li data-got={sum.chain || undefined}>
        <b>
          Free chain {sum.chain ? <Got /> : `from ${rupees(CHAIN_GIFT.minimum)}`}
        </b>
        <i aria-hidden="true">
          <u style={{ "--to": Math.min(1, sum.total / CHAIN_GIFT.minimum) } as CSSProperties} />
        </i>
      </li>
    </ul>
  );
};

/*
  The bag: every piece at its own price, the free ones marked as such, one line
  for what the offer takes off, one total, one button. Between them the one next
  step there is: the piece that would be free, or one that brings the chain.
*/
const Bag = ({ open, onClose, cart, ideas, first, chain, onOpen, onAll, onCheckout }: {
  open: boolean;
  onClose: () => void;
  cart: Cart;
  /** What goes with it, best first; pieces already in the bag are left out here. */
  ideas: Piece[];
  /** What an empty bag shows: pieces to look at. */
  first: Piece[];
  chain: Gift;
  /** To the page of a piece; it may be one that is not in the shop any more. */
  onOpen: (piece: Piece) => void;
  /** To all pieces, from an empty bag. */
  onAll: () => void;
  /** It says when the payment page is there, or that it did not open. */
  onCheckout: () => Promise<void>;
}) => {
  const [here, setHere] = useState(false);
  /** The checkout is on its way: the button says so, and a second tap does nothing. */
  const [going, setGoing] = useState(false);
  /** What was taken out last, to be put back with one tap. */
  const [out, setOut] = useState<Line | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const shut = useRef<HTMLButtonElement>(null);
  const all = useRef<HTMLDivElement>(null);
  /* A second tap of the same finger must not land on what has come to stand under it. */
  const free = useRef(0);
  useEffect(() => {
    if (open) {
      free.current = performance.now() + 420;
      setGoing(false);
      setOut(null);
      return setHere(true);
    }
    const t = window.setTimeout(() => setHere(false), calm() ? 0 : 260);
    return () => clearTimeout(t);
  }, [open]);
  useOver(here && open, box, onClose);
  /* A code of her own is typed on another page, or in another window. */
  const [, again] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (!here) return;
    window.addEventListener(PROMO_EVENT, again);
    return () => window.removeEventListener(PROMO_EVENT, again);
  }, [here]);
  if (!here) return null;

  const lines = cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity }));
  const sum = sumOf(lines);
  const held = new Set(cart.lines.map((l) => l.piece.handle));
  const others = sum.pieces ? ideas.filter((p) => !held.has(p.handle) && p.handle !== out?.piece.handle && p.name !== chain.name) : [];
  /* With one piece, or three, the next one is free: those that cost nothing come first, dearer ones only where these are few. */
  const next = sum.pieces % 2 > 0;
  const gifts = others.filter((p) => p.price <= sum.upTo);
  /* With two, or four, there is the free chain. Only pieces that add just their own price: a cheaper one would take the place of the one that is free. The first ones are those that bring the chain by themselves. */
  const own = others.filter((p) => p.price >= sum.dearest);
  const bring = own.filter((p) => p.price >= sum.chainShort);
  /* With both of them earned there is nothing left to say. */
  const offers = (next ? (gifts.length < FEW ? [...gifts, ...others.filter((p) => p.price > sum.upTo)] : gifts) : sum.chain ? [] : bring.length ? bring : own).slice(0, 8);
  const pieces = cart.lines.map((l) => l.piece);

  /* What did not go in, and why. */
  const error = cart.error && (
    <p className="ca-small ca-bag__error" role="alert">
      {cart.error}
    </p>
  );

  /* An empty bag shows pieces that can go into it with one tap. */
  const start = [...new Set([...first, ...ideas])].filter((p) => p.name !== chain.name && !p.out && !p.choice).slice(0, 6);
  const put = (piece: Piece) => {
    free.current = performance.now() + 420;
    navigator.vibrate?.(8);
    setOut(null);
    cart.add([piece]);
    /* What it has brought stands at the top. */
    all.current?.scrollTo({ top: 0, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  const remove = ({ piece, quantity }: Line, row: HTMLElement) => {
    free.current = performance.now() + 420;
    /* The focus must not fall out of the bag with the row. */
    shut.current?.focus({ preventScroll: true });
    const gone = () => {
      cart.remove(piece.handle);
      setOut({ piece, quantity });
    };
    if (calm()) return gone();
    row.style.overflow = "hidden";
    const folds = row.animate([{ height: `${row.offsetHeight}px`, opacity: 1 }, { opacity: 0, offset: 0.5 }, { height: "0px", opacity: 0 }], { duration: 280, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    folds.onfinish = () => {
      gone();
      /* The row may be another line's by then: that one stands there in full. */
      requestAnimationFrame(() => {
        folds.cancel();
        row.style.overflow = "";
      });
    };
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
        if (performance.now() >= free.current || (e.target as Element).closest(".ca-x")) return;
        /* Nor may a link go its own way then. */
        e.preventDefault();
        e.stopPropagation();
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
        <div ref={all} className="ca-bag__scroll">
          <Gains sum={sum} />
          {!sum.pieces && (
            <div className="ca-bag__none">
              <p>Your bag is empty</p>
              <Tiles pieces={start} plain onOpen={onOpen} onAdd={put} />
            </div>
          )}
          <ul className="ca-bag__rows" aria-label="In your bag">
            {cart.lines.map(({ piece: p, quantity }, i) => {
              /* How many of it are free. */
              const free = sum.free[i];
              /* What was chosen of it, and whom it fits. */
              const fit = p.check ? p.fits : sizedOf(p) && !/US \d/.test(p.chosen ?? "") ? linesOf({ ...p, chosen: undefined, tone: undefined, pair: undefined }).under : undefined;
              return (
                <li key={p.handle}>
                  <div>
                    <To to={pageOf(p, p.colour ? undefined : p.chosen?.split(", ").find((s) => !/^US /.test(s)))} onGo={() => onOpen(p)} aria-label={`Open ${p.name}`}>
                      <Cut piece={p} small />
                    </To>
                    <div>
                      <b>{linesOf(p).name}</b>
                      {p.chosen && <small>{p.chosen}</small>}
                      {fit && <small>{fit}</small>}
                      {quantity < 1 && <small>Sold out meanwhile</small>}
                      {free > 0 && free < quantity && (
                        <small className="ca-bag__free">
                          {free} of {quantity} free
                        </small>
                      )}
                    </div>
                    <span className="ca-price">
                      {free > 0 && free === quantity ? (
                        <>
                          Free
                          <s>
                            <span className="ca-sr">instead of </span>
                            {rupees(p.price * quantity)}
                          </s>
                        </>
                      ) : (
                        <Price piece={p} many={quantity - free} />
                      )}
                    </span>
                    <div className="ca-bag__foot">
                      <div className="ca-many" role="group" aria-label={`How many of ${p.name}`}>
                        <button type="button" onClick={() => cart.set(p.handle, quantity - 1)} disabled={quantity < 2} aria-label="One less">
                          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                            <path d="M1 6h10" />
                          </svg>
                        </button>
                        <output>{quantity}</output>
                        <button type="button" onClick={() => cart.set(p.handle, quantity + 1)} disabled={quantity > 8} aria-label="One more">
                          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                            <path d="M1 6h10M6 1v10" />
                          </svg>
                        </button>
                      </div>
                      <button type="button" className="ca-bag__bin" onClick={(e) => remove({ piece: p, quantity }, e.currentTarget.closest("li")!)} aria-label={`Remove ${p.name}`}>
                        <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true">
                          <path d="M3.5 5.6h13M7.8 5.6V3.4h4.4v2.2M5.3 5.6l.8 11h7.8l.8-11M8.5 8.6v5M11.5 8.6v5" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
            {out && !held.has(out.piece.handle) && (
              <li key="out" className="ca-bag__out">
                <p role="status">{linesOf(out.piece).name} removed</p>
                <button
                  type="button"
                  className="ca-link"
                  onClick={() => {
                    cart.add([out.piece], out.quantity);
                    setOut(null);
                  }}
                >
                  Undo
                </button>
              </li>
            )}
            {sum.chain && (
              <li key="chain">
                <div>
                  <span>
                    <span className="ca-cut">
                      <img src={chain.photo} alt="" data-in="" className="ca-pic" />
                    </span>
                  </span>
                  <div>
                    <b>{chain.name}</b>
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
              <h3>{next ? offerNext(sum.pieces, sum.upTo) : `Free chain from ${rupees(CHAIN_GIFT.minimum)}`}</h3>
              <ul key={sum.pieces} tabIndex={0} aria-label="Swipe for more">
                {offers.map((p) => {
                  /* What it costs her: the difference in the total. Nothing, where it is the free one; the difference in price, where it is dearer than the one that is free then. */
                  const adds = sumOf([...lines, p]).total - sum.total;
                  return (
                    <li key={p.handle}>
                      <To to={pageOf(p)} onGo={() => onOpen(p)} aria-label={`Open ${p.name}, ${adds > 0 ? `adds ${rupees(adds)} to your total` : `free instead of ${rupees(p.price)}`}`}>
                        <Cut piece={p} small loading="lazy" />
                        <b>{linesOf(p).name}</b>
                      </To>
                      <div className="ca-next__add">
                        <p>
                          {!adds ? "Free" : adds < p.price ? `+${rupees(adds)}` : rupees(p.price)}
                          {adds < p.price && <s>{rupees(p.price)}</s>}
                        </p>
                        <button type="button" className="ca-next__put" onClick={() => put(p)} aria-label={`Add ${p.name} to your bag`}>
                          Add
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {sum.pieces > 0 && <Strip of={["Free delivery", "COD available", `${percent(PREPAID_RATE)} off prepaid orders`, "Gift-boxed", ...(pieces.every((p) => /3\s?years/.test(p.metal ?? "")) ? ["Plating assured for 3 years"] : []), RETURNS]} />}
        </div>
        {!sum.pieces && (
          <footer>
            {error}
            <To to={listOf("All")} className="ca-buy" onGo={onAll}>
              Keep looking
            </To>
          </footer>
        )}
        {sum.pieces > 0 && (
          <footer>
            <div className="ca-sum" aria-live="polite">
              {sum.off > 0 && (
                <p>
                  <span>{OFFER_WORDS.name}</span>
                  <span>−{rupees(sum.off)}</span>
                </p>
              )}
              <p className="ca-sum__total">
                <span>Total</span>
                <span>
                  {/* What the same pieces come to at their crossed-out prices, the one above the other in every row. */}
                  {sum.saves > 0 && (
                    <s>
                      <span className="ca-sr">instead of </span>
                      {rupees(sum.mrp)}
                    </s>
                  )}
                  {rupees(sum.total)}
                </span>
              </p>
              <p>
                <span>Pay online, {percent(PREPAID_RATE)} off</span>
                <span>{rupees(sum.online)}</span>
              </p>
            </div>
            <div className="ca-trust">
              <span>
                <i aria-hidden="true">★</i> <span className="ca-sr">The shop is rated </span>
                {SHOP_RATING}/5
              </span>
              <Pays />
            </div>
            {error}
            <button
              type="button"
              className="ca-buy"
              aria-busy={going || undefined}
              onClick={() => {
                if (going) return;
                setGoing(true);
                /* If it does not open, she can try again. */
                void onCheckout().finally(() => setGoing(false));
              }}
            >
              {going ? "One moment…" : `Checkout · ${rupees(sum.total)}`}
            </button>
          </footer>
        )}
      </div>
    </div>
  );
};

export default Bag;
