import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { formatDeliveryDate } from "@/lib/serviceability";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { PREPAID_RATE } from "@/lib/prepaid";
import { PROMO_EVENT } from "@/lib/promo";
import { SHOP_RATING } from "@/lib/trust";
import { Cross, Cut, linesOf, listOf, Own, pageOf, Price, sizedOf, To } from "./bits";
import { calm } from "./film";
import { Fits } from "./Fit";
import { useTold } from "./fits";
import { dayFor, usePin } from "./Pin";
import { most, nextRate, percent, rupees, sumOf } from "./sums";
import { noteOf, Tiles } from "./Tile";
import { Pays } from "./Trust";
import type { Asks, Cart, Line, Piece } from "./types";
import { useOver } from "./useOver";
import { allOf } from "./Wear";

/** The free chain: its name, and the shop's photograph of it, cut out. */
export type Gift = { name: string; photo: string };

const Got = () => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
    <path d="M1.8 6.4 4.8 9.2 10.4 2.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

/*
  The two rewards, first of all in the bag, each with what it takes: one goes by pieces,
  the other by rupees, so each has its own line, filled as far as the bag has
  come. The rupees are those of the total, with the offer already taken off, as
  the checkout counts them. What is still missing is not said: every further
  piece brings the total down as well, so that figure would not hold.
*/
const Gains = ({ sum }: { sum: ReturnType<typeof sumOf> }) => {
  const full = sum.pieces >= most.pieces;
  return (
    <ul className="ca-gains" aria-label="What a fuller bag brings">
      <li data-got={full || undefined}>
        <b>
          Extra {percent(most.rate)} off {full ? <Got /> : `any ${most.pieces}`}
        </b>
        <small>{full ? `Taken off ${allOf(sum.pieces)}` : sum.rate ? `${percent(sum.rate)} off so far` : sum.pieces ? "1 piece so far" : "Mixed as you like"}</small>
        <i aria-hidden="true">
          {Array.from({ length: most.pieces }, (_, i) => (
            <u key={i} style={{ "--to": sum.pieces > i ? 1 : 0 } as CSSProperties} />
          ))}
        </i>
      </li>
      <li data-got={sum.chain || undefined}>
        <b>
          Free chain {sum.chain ? <Got /> : `from ${rupees(CHAIN_GIFT.minimum)}`}
        </b>
        <small>{sum.chain ? "In your bag" : sum.pieces ? `${rupees(sum.total)} ${sum.rate ? `after ${percent(sum.rate)} off` : "so far"}` : `Worth ${rupees(CHAIN_GIFT.worth)}`}</small>
        <i aria-hidden="true">
          <u style={{ "--to": Math.min(1, sum.total / CHAIN_GIFT.minimum) } as CSSProperties} />
        </i>
      </li>
    </ul>
  );
};

/*
  The bag: every piece at its own price, one line for what the offer takes off,
  one total, one button. Between them the one next step there is, a piece that
  makes the offer better.
*/
const Bag = ({ open, onClose, cart, ideas, first, chain, asks, onFit, onOpen, onAll, onGo, onCheckout }: {
  open: boolean;
  onClose: () => void;
  cart: Cart;
  /** What goes with it, best first; pieces already in the bag are left out here. */
  ideas: Piece[];
  /** What an empty bag shows: pieces to look at. */
  first: Piece[];
  chain: Gift;
  /** Asks about what is in it. */
  asks: Asks;
  onFit: (piece: Piece) => void;
  /** To the page of a piece; it may be one that is not in the shop any more. */
  onOpen: (piece: Piece) => void;
  /** To all pieces, from an empty bag. */
  onAll: () => void;
  /** To another page of the shop. */
  onGo: (to: string) => void;
  /** It says when the payment page is there, or that it did not open. */
  onCheckout: () => Promise<void>;
}) => {
  const [here, setHere] = useState(false);
  /** The checkout is on its way: the button says so, and a second tap does nothing. */
  const [going, setGoing] = useState(false);
  /** What was taken out last, to be put back with one tap. */
  const [out, setOut] = useState<(Line & { /** What went with it. */ lost: string }) | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const shut = useRef<HTMLButtonElement>(null);
  const all = useRef<HTMLDivElement>(null);
  const pin = usePin();
  const day = dayFor(pin);
  const toldOf = useTold();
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
  const rate = nextRate(sum.pieces, sum.rate);
  const others = ideas.filter((p) => !held.has(p.handle) && p.handle !== out?.piece.handle && p.name !== chain.name);
  /* Once no further piece makes the offer better there is the free chain: then only pieces are shown that bring it by themselves. */
  const bring = rate === null && !sum.chain ? others.filter((p) => p.price >= sum.chainShort) : [];
  /* With both of them earned there is nothing left to say. */
  const offers = sum.pieces && (rate !== null || !sum.chain) ? (bring.length ? bring : others).slice(0, 8) : [];
  /* The first bracelet whose size she has not checked yet, and the first ring: there it says that a wrong size stays with her. */
  const pieces = cart.lines.map((l) => l.piece);
  const unsure = [pieces.find((p) => p.check && !toldOf(p)), pieces.find(sizedOf)];
  /* Its name is never broken in two. */
  const gift = chain.name.replace(/ /g, "\u00a0");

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
    const then = sumOf(lines.filter((l) => l.handle !== piece.handle));
    const lost = [then.rate < sum.rate && (then.rate ? `Extra ${percent(then.rate)} off now, not ${percent(sum.rate)}` : `The extra ${percent(sum.rate)} off went with it`), sum.chain && !then.chain && "the free chain is out too"].filter(Boolean).join(", ");
    free.current = performance.now() + 420;
    /* The focus must not fall out of the bag with the row. */
    shut.current?.focus({ preventScroll: true });
    const gone = () => {
      cart.remove(piece.handle);
      setOut({ piece, quantity, lost: lost && lost[0].toUpperCase() + lost.slice(1) });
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
          <div>
            <h2 className="ca-h">Your bag</h2>
            <small>{sum.pieces ? cart.lines.some((l) => l.piece.to) ? "Delivered free" : `Delivered free ${day ? `by ${formatDeliveryDate(day.by)}` : "in 3–5 working days"}` : "There is nothing in it yet"}</small>
          </div>
          <button ref={shut} type="button" className="ca-x" onClick={onClose} aria-label="Close your bag">
            <Cross />
          </button>
        </header>
        <div ref={all} className="ca-bag__scroll">
          <Gains sum={sum} />
          {!sum.pieces && (
            <div className="ca-bag__none">
              <Tiles pieces={start} onOpen={onOpen} onAdd={put} />
            </div>
          )}
          <ul className="ca-bag__rows" aria-label="In your bag">
            {cart.lines.map(({ piece: p, quantity }) => {
              const { name, under } = linesOf(p);
              return (
                <li key={p.handle}>
                  <div>
                    <To to={pageOf(p, p.colour ? undefined : p.chosen?.split(", ").find((s) => !/^US /.test(s)))} onGo={() => onOpen(p)} aria-label={`Open ${p.name}`}>
                      <Cut piece={p} small />
                    </To>
                    <div>
                      <b>{name}</b>
                      {p.check && (p.chosen ?? p.tone) && <small>{p.chosen ?? p.tone}</small>}
                      <small>{p.check ? <Fits piece={p} onFit={() => onFit(p)} /> : under}</small>
                      {quantity < 1 && <small>Sold out meanwhile</small>}
                      {p.pre && <small>Ships within 2 weeks</small>}
                      {unsure.includes(p) && <small className="ca-bag__keep">No exchange for a wrong size</small>}
                    </div>
                    <span className="ca-price">
                      <Price piece={p} many={quantity} />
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
                      <button type="button" className="ca-link" onClick={(e) => remove({ piece: p, quantity }, e.currentTarget.closest("li")!)} aria-label={`Remove ${p.name}`}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
            {out && !held.has(out.piece.handle) && (
              <li key="out" className="ca-bag__out">
                <p role="status">
                  {linesOf(out.piece).name} is out of your bag
                  {out.lost && <small>{out.lost}</small>}
                </p>
                <button
                  type="button"
                  className="ca-link"
                  onClick={() => {
                    cart.add([out.piece], out.quantity);
                    setOut(null);
                  }}
                >
                  Put it back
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
                    <small>Our gift, however you pay</small>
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
              <div className="ca-next__say">
                {rate === null && <img src={chain.photo} alt="" />}
                <h3>
                  {rate === null
                    ? bring.length
                      ? `Add one of these, and a ${gift} worth ${rupees(CHAIN_GIFT.worth)} is free`
                      : `From ${rupees(CHAIN_GIFT.minimum)}, a ${gift} worth ${rupees(CHAIN_GIFT.worth)} is free`
                    : rate < most.rate
                      ? `Add one more for an extra ${percent(rate)} off, or two for ${percent(most.rate)}`
                      : `Add one more, extra ${percent(rate)} off ${allOf(sum.pieces + 1)}`}
                </h3>
              </div>
              <ul key={sum.pieces} tabIndex={0} aria-label="Swipe for more">
                {offers.map((p) => {
                  /* What it costs her: the difference in the total, with the offer it brings taken off all of them. Beside two dear pieces a small one can make the total less. */
                  const then = sumOf([...lines, p]);
                  const adds = then.total - sum.total;
                  const fit = noteOf(p);
                  return (
                    <li key={p.handle}>
                      <To to={pageOf(p)} onGo={() => onOpen(p)} aria-label={`Open ${p.name}, ${adds < 0 ? `takes ${rupees(-adds)} off` : `adds ${rupees(adds)} to`} your total`}>
                        <Cut piece={p} small loading="lazy" />
                        <b>{linesOf(p).name}</b>
                      </To>
                      {fit && <small>{fit}</small>}
                      <div className="ca-next__add">
                        <p>
                          <small>
                            <span>{adds < 0 ? `Saves you ${rupees(-adds)}` : adds < p.price ? `Only ${rupees(adds)} more` : rupees(p.price)}</span>
                          </small>
                          {adds < p.price && <small>{rupees(p.price)} by itself</small>}
                          {then.chain && !sum.chain && rate !== null && <small>With a free chain</small>}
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
          {sum.pieces > 0 && <p className="ca-small ca-bag__faulty">{pieces.every((p) => /3\s?years/.test(p.metal ?? "")) ? "It all comes gift-boxed. The plating is assured for 3 years." : "It all comes gift-boxed."} If a piece arrives faulty, tell us within 7 days. We repair it, replace it or give store credit.</p>}
          {sum.pieces > 0 && (
            <p className="ca-small ca-bag__ask">
              <Own asks={{ ...asks, go: onGo }} to="/exchange-return-policy" className="ca-link">
                Returns
              </Own>
              <a className="ca-link" href={asks.href} target="_blank" rel="noopener noreferrer">
                Ask about your bag on WhatsApp
              </a>
            </p>
          )}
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
              {sum.rate > 0 && (
                <p>
                  <span>
                    Pieces {rupees(sum.goods)}, extra {percent(sum.rate)} off
                  </span>
                  <span>−{rupees(sum.off)}</span>
                </p>
              )}
              <p className="ca-sum__total">
                <span>
                  Pay online <small>extra {percent(PREPAID_RATE)} off</small>
                </span>
                <span>{rupees(sum.online)}</span>
              </p>
              {(!day || day.cod) && (
                <p>
                  <span>or cash on delivery</span>
                  <span>{rupees(sum.total)}</span>
                </p>
              )}
            </div>
            <div className="ca-trust">
              <span>
                <i aria-hidden="true">★</i> <span className="ca-sr">The shop is rated </span>
                {SHOP_RATING}/5 <span aria-hidden="true">shop rating</span>
              </span>
              <Pays bare />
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
              {going ? "Opening the checkout…" : "Checkout"}
            </button>
          </footer>
        )}
      </div>
    </div>
  );
};

export default Bag;
