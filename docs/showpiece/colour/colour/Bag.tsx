import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { Big, Cross, Cut, fieldOf, Less, Links, Pic, Price, Take } from "./bits";
import { calm, cutOver, cutPath } from "./film";
import { useFlood } from "./flood";
import Pin from "./Pin";
import Roll from "./Roll";
import { all, nextRate, percent, rupees, sharesOf, sumOf } from "./sums";
import type { Cart, Piece } from "./types";
import { useOver } from "./useOver";

/** Where a block comes from: a place on the screen, and where on it she wears the piece, if it is her photo and not its colour alone. */
export type Start = { rect: DOMRect; worn?: { x: number; y: number } };
export type Opening = null | { from: Map<string, Start> };
/** The free chain: its name, one repeat of its links, and the shop's photograph of it. */
export type Gift = { name: string; link: string; velvet: string };

const EASE = "cubic-bezier(.3,.7,.1,1)";
const LEAD = 300; // the stone's colour comes over her photo
const MOVE = 580; // and the block goes to its place in the bag

/*
  A block grows out of the place it came from. Out of a strip she wears it in:
  its colour floods over her from the jewel, the jewel comes off, and the whole
  strip folds into its block. Out of a tile, or the page itself: it only moves.
*/
const grow = (block: HTMLElement, { rect: from, worn }: Start, delay: number) => {
  const to = block.getBoundingClientRect();
  if (!to.width || !to.height) return;
  const lead = worn ? LEAD : 0;
  const time = { duration: lead + MOVE, delay, fill: "backwards" as const };
  const turn = lead / (lead + MOVE);
  const [sx, sy] = [from.width / to.width, from.height / to.height];
  const there = `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${sx},${sy})`;
  const ground = block.querySelector<HTMLElement>(".cl-block__ground")!;
  const photo = block.querySelector<HTMLElement>(".cl-block__photo")!;
  const p = photo.getBoundingClientRect();
  const shift = (x: number, y: number, k: number) => `translate(${x - p.x - p.width / 2}px,${y - p.y - p.height / 2}px) scale(${k})`;
  if (worn) {
    const [x, y] = [worn.x - from.x, worn.y - from.y];
    const r = cutOver(x, y, from.width, from.height);
    /* Drawn before the ground is stretched over the strip, so it is squeezed by as much first. */
    const cut = (k: number) => cutPath(x / sx, y / sy, (r * k) / sx, (r * k) / sy);
    ground.animate(
      [
        { transform: there, clipPath: cut(0), easing: "cubic-bezier(.35,0,.3,1)" },
        { transform: there, clipPath: cut(1), offset: turn, easing: EASE },
        { transform: "none", clipPath: cut(1) },
      ],
      time,
    );
    photo.animate(
      [
        { transform: shift(worn.x, worn.y, 0.3), opacity: 0, easing: "cubic-bezier(.2,.8,.2,1)" },
        { opacity: 1, offset: turn * 0.45 },
        { transform: shift(from.x + from.width * 0.62, from.y + from.height / 2, Math.min(1.5, sy * 0.96)), opacity: 1, offset: turn, easing: EASE },
        { transform: "none", opacity: 1 },
      ],
      time,
    );
  } else {
    ground.animate([{ transform: there }, { transform: "none" }], { ...time, easing: EASE });
    photo.animate([{ transform: shift(from.x + from.width / 2, from.y + from.height / 2, Math.min(2.2, Math.max(0.7, sy))), opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: "none", opacity: 1 }], { ...time, easing: EASE });
  }
  block.querySelector<HTMLElement>(".cl-block__say")!.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 360, delay: delay + lead + 260, easing: "ease-out", fill: "backwards" });
};

/*
  The free chain, over the stack. On the way to it, it is its own
  links across the block, gold as far as they are earned. Once it is hers, the
  chain itself floods in, on its green velvet.
*/
const GiftBlock = ({ gift, sum }: { gift: Gift; sum: ReturnType<typeof sumOf> }) => {
  const box = useRef<HTMLElement>(null);
  const won = useRef<HTMLDivElement>(null);
  /* The moment it is earned: the last links turn to gold, then the block opens wide and shows her the chain. */
  const [hers, setHers] = useState(sum.chain);
  useEffect(() => {
    if (hers === sum.chain) return;
    if (!sum.chain || calm()) return setHers(sum.chain);
    const t = window.setTimeout(() => {
      setHers(true);
      const h = box.current!.clientHeight;
      const wide = `${Math.min(240, innerHeight * 0.36)}px`;
      box.current!.animate([{ height: `${h}px`, easing: EASE }, { height: wide, offset: 0.2 }, { height: wide, offset: 0.78, easing: EASE }, { height: `${h}px` }], 2300);
      navigator.vibrate?.([10, 60, 16]);
    }, 760);
    return () => clearTimeout(t);
  }, [sum.chain, hers]);
  const [size, setSize] = useState({ w: 390, h: 124 });
  useLayoutEffect(() => {
    const el = box.current!;
    const lay = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    lay();
    const ro = new ResizeObserver(lay);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useFlood(won, hers, { x: size.w * 0.8, y: size.h * 0.7, ...size });
  return (
    <section ref={box} className="cl-gift" aria-label="Your free chain">
      <div className="cl-gift__way" aria-hidden={hers || undefined}>
        <p>
          <b>{sum.chain ? "It is yours" : `${rupees(sum.chainShort)} to go`}</b>
          <span>
            {sum.chain ? `The ${gift.name}, worth` : `and the ${gift.name} is free. Worth`} {rupees(CHAIN_GIFT.worth)}.
          </span>
        </p>
        <Links src={gift.link} part={sum.chainPart} />
      </div>
      <div ref={won} className="cl-gift__won" aria-hidden={!hers || undefined}>
        <Pic src={gift.velvet} />
        <p>
          <Big>Free</Big>
          <span>
            {gift.name},<br />
            worth {rupees(CHAIN_GIFT.worth)},<br />
            however you pay
          </span>
        </p>
      </div>
    </section>
  );
};

/*
  The bag is a stack of colours. Each piece in it is one full block of its own
  stone's colour. There is one next step at a time: under them the piece that
  is still missing and what it would take off, and once the best offer is
  reached, over them the free chain.
*/
const Bag = ({ open, onClose, cart, ideas, chain, onOpen, onCheckout, note }: {
  open: Opening;
  onClose: () => void;
  cart: Cart;
  /** What goes with it, best first; pieces already in the bag are left out here. */
  ideas: Piece[];
  chain: Gift;
  onOpen: (piece: Piece) => void;
  onCheckout?: () => void;
  note?: ReactNode;
}) => {
  const [here, setHere] = useState(false);
  const [going, setGoing] = useState(false);
  const [asked, setAsked] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shut = useRef<HTMLButtonElement>(null);
  const from = useRef(new Map<string, Start>());
  const first = useRef(false);
  const settle = useRef(0);
  const highs = useRef(new Map<string, number>());
  const chained = useRef(false);
  /* A second tap of the same finger must not land on what has come to stand under it. */
  const free = useRef(0);

  useEffect(() => {
    if (open) {
      from.current = new Map(calm() ? [] : open.from);
      first.current = true;
      setHere(true);
      setGoing(false);
      setAsked(false);
    } else if (here) {
      setGoing(true);
      const t = window.setTimeout(() => {
        setHere(false);
        setGoing(false);
      }, calm() ? 0 : 300);
      return () => clearTimeout(t);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useOver(here, box, onClose);

  /* New blocks grow out of where they were. The first time the white and the rest of the bag come in behind them; on its own the bag comes up from below. */
  useLayoutEffect(() => {
    const el = box.current;
    if (!here || !el) return;
    const starts = from.current;
    const opening = first.current;
    first.current = false;
    if (opening) free.current = performance.now() + (starts.size ? 900 : 450);
    /* The fewer pieces there are, the larger they stand. The ones that were here go to their new height once the new ones know their place. */
    const blocks = [...el.querySelectorAll<HTMLElement>(".cl-block")];
    const before = opening ? new Map<string, number>() : highs.current;
    highs.current = new Map(blocks.map((b) => [b.dataset.key!, b.offsetHeight]));
    const settleHeights = () =>
      calm() ||
      blocks.forEach((b) => {
        const [was, now] = [before.get(b.dataset.key!), highs.current.get(b.dataset.key!)];
        if (was && now && was !== now) b.animate([{ height: `${was}px` }, { height: `${now}px` }], { duration: 460, easing: EASE });
      });
    /* The chain is won in here: it is brought into sight while it opens. */
    const hers = sumOf(cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity }))).chain;
    if (hers && !chained.current && !opening) el.querySelector(".cl-gift")?.scrollIntoView({ block: "nearest", behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
    chained.current = hers;
    if (!starts.size) {
      settleHeights();
      if (opening && !calm()) el.animate([{ transform: "translateY(102%)" }, { transform: "none" }], { duration: 440, easing: "cubic-bezier(.32,.72,0,1)" });
      return;
    }
    let i = 0;
    let lead = 0;
    blocks.forEach((b) => {
      const start = starts.get(b.dataset.key!);
      if (!start) return;
      starts.delete(b.dataset.key!);
      if (start.worn) lead = LEAD;
      grow(b, start, i++ * 30);
    });
    settleHeights();
    if (opening || lead) {
      el.dataset.moving = "";
      clearTimeout(settle.current);
      settle.current = window.setTimeout(() => delete el.dataset.moving, lead + MOVE + 120);
    }
    if (!opening) return;
    const enter = (part: string, frames: Keyframe[], delay: number, duration: number) => el.querySelectorAll(part).forEach((e) => e.animate(frames, { duration, delay, easing: EASE, fill: "backwards" }));
    enter(".cl-bag__white", [{ opacity: 0 }, { opacity: 1 }], lead * 0.8, 240);
    enter(".cl-bag__head", [{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }], lead * 0.8 + 90, 320);
    enter(".cl-sum", [{ transform: "translateY(101%)" }, { transform: "none" }], lead * 0.8, 520);
    enter(".cl-gift", [{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], lead + 220, 420);
    enter(".cl-next, .cl-when", [{ opacity: 0 }, { opacity: 1 }], lead + 340, 320);
  }, [here, cart.lines]);

  const add = useCallback(
    (piece: Piece, tile: HTMLElement) => {
      free.current = performance.now() + 500;
      navigator.vibrate?.(10);
      if (!calm()) from.current.set(piece.handle, { rect: tile.getBoundingClientRect() });
      cart.add([piece]);
    },
    [cart],
  );
  const remove = (piece: Piece, block: HTMLElement) => {
    free.current = performance.now() + 500;
    navigator.vibrate?.(8);
    if (calm()) return cart.remove(piece.handle);
    block.style.overflow = "hidden";
    block.animate([{ height: `${block.offsetHeight}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 260, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = () => cart.remove(piece.handle);
    /* The focus must not fall out of the bag with the block. */
    shut.current?.focus({ preventScroll: true });
  };

  if (!here) return null;
  const lines = cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity }));
  const sum = sumOf(lines);
  const shares = sharesOf(lines);
  const held = new Set(cart.lines.map((l) => l.piece.handle));
  const rate = nextRate(sum.pieces);
  const others = ideas.filter((p) => !held.has(p.handle)).map((piece) => ({ piece, adds: sumOf([...lines, piece]).total - sum.total }));
  /* While the chain is not hers and one more piece can make it hers, only those that do are shown. */
  const able = rate === null && !sum.chain ? others.filter((o) => o.adds >= sum.chainShort) : [];
  const offers = (able.length ? able : others).slice(0, 10);

  return (
    <div
      ref={box}
      className="cl-bag"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Your bag"
      data-going={going || undefined}
      onClickCapture={(e) => {
        if (performance.now() < free.current && !(e.target as Element).closest(".cl-x")) e.stopPropagation();
      }}
    >
      <span className="cl-bag__white" aria-hidden="true" />
      <header className="cl-bag__head" data-rate={sum.rate > 0 || undefined}>
        <h2>
          Your bag{sum.pieces > 0 && <span>{sum.pieces}</span>}
        </h2>
        {sum.rate > 0 && (
          <Big as="p">
            <Less value={sum.off} />
          </Big>
        )}
        <button ref={shut} type="button" className="cl-x" onClick={onClose} aria-label="Close your bag">
          <Cross />
        </button>
      </header>
      <div className="cl-bag__scroll">
        {sum.pieces === 0 && <p className="cl-empty">Nothing in it yet. Any 2 pieces are extra 10% off, any 3 are extra 20% off.</p>}
        {/* The free chain comes first: it is what the best offer is about. */}
        {sum.pieces > 0 && rate === null && <GiftBlock gift={chain} sum={sum} />}
        <ul className="cl-blocks" data-many={Math.min(3, cart.lines.length)} aria-label="In your bag">
          {cart.lines.map(({ piece: p, quantity }, i) => (
            <li key={p.handle} className="cl-block" data-key={p.handle} style={fieldOf(p)}>
              <span className="cl-block__ground" />
              <button type="button" className="cl-block__photo" onClick={() => onOpen(p)} disabled={!p.jewel} aria-label={`Open ${p.name}`}>
                <Cut piece={p} />
              </button>
              <div className="cl-block__say">
                <b>{p.name}</b>
                {p.size && <small>{p.size}</small>}
                <span>
                  <Price now={shares[i]} piece={p} many={quantity} roll />
                  {quantity > 1 && ` · ${quantity} of them`}
                </span>
                <button type="button" onClick={(e) => remove(p, e.currentTarget.closest<HTMLElement>(".cl-block")!)} aria-label={`Remove ${p.name}`}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>

        {offers.length > 0 && (
          <section className="cl-next" aria-label="Goes with it">
            <h3 key={sum.pieces}>
              {rate !== null && sum.pieces > 0 ? (
                <>
                  Add one more, <b>extra {percent(rate)} off {all(sum.pieces + 1)}</b>
                </>
              ) : able.length ? (
                <>
                  {offers.length > 1 ? "Any one of these" : "This one"} <b>makes the chain free</b>
                </>
              ) : (
                "Goes with it"
              )}
            </h3>
            <ul className="cl-ideas" tabIndex={0} aria-label="Pieces that go with it, swipe for more">
              {offers.map(({ piece: p, adds }) => (
                <li key={p.handle}>
                  {/* It has its own price until there is an offer that is already on for it. */}
                  <button type="button" style={fieldOf(p)} onClick={(e) => add(p, e.currentTarget)} aria-label={`Add ${p.name}, ${rupees(p.price)}, adds ${rupees(adds)} to the total`}>
                    <span className="cl-tile">
                      <Cut piece={p} loading="lazy" />
                    </span>
                    <span className="cl-ideas__say">
                      <b>{p.name}</b>
                      {p.size && <small>{p.size}</small>}
                      <span>
                        <Price now={rate === null ? adds : p.price} piece={p} />
                      </span>
                    </span>
                    <Take adds={adds} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="cl-when">
          <Pin />
          <p className="cl-small">Free delivery in 3–5 working days. Arrived faulty? Tell us within 7 days.</p>
        </div>
      </div>

      {sum.pieces > 0 && (
        <footer className="cl-sum">
          <div aria-live="polite">
            {sum.off > 0 && (
              <p className="cl-sum__line cl-sum__off">
                <span>
                  Extra {percent(sum.rate)} off {all(sum.pieces)}
                </span>
                <span>
                  <span className="cl-sr">minus </span>
                  <span aria-hidden="true">−</span>
                  <Roll value={sum.off} />
                </span>
              </p>
            )}
            {/* What is crossed out here is what the lines cross out, added up. */}
            <p className="cl-sum__total">
              <span>Total</span>
              <span>
                {(sum.off > 0 || sum.saves > 0) && (
                  <s>
                    <span className="cl-sr">{sum.off > 0 ? "instead of " : "MRP "}</span>
                    {rupees(sum.off > 0 ? sum.goods : sum.mrp)}
                  </s>
                )}
                <Roll value={sum.total} />
              </span>
            </p>
            <p className="cl-sum__line">
              <span>{sum.saves > 0 ? `You save ${rupees(sum.saves)} on MRP` : "Free delivery"}</span>
              <span>{rupees(sum.online)} online, extra 5% off</span>
            </p>
          </div>
          <p className="cl-trust">
            <span>
              Shop <i aria-hidden="true">★</i> <span className="cl-sr">rated </span>
              {SHOP_RATING}/5 · trusted by {clientsLabel}
            </span>
            <span>UPI, cards, COD</span>
          </p>
          <button
            type="button"
            className="cl-buy cl-buy--ink"
            onClick={() => {
              setAsked(true);
              onCheckout?.();
            }}
          >
            Checkout
          </button>
          {asked && note && (
            <p className="cl-sum__note" role="status">
              {note}
            </p>
          )}
        </footer>
      )}
    </div>
  );
};

export default Bag;
