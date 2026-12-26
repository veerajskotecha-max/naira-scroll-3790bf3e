import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { Big, Cross, Cut, fieldOf, Less, Links, linesOf, Name, Pic, Price, sizeOf, Take } from "./bits";
import { calm, cutOver, cutPath } from "./film";
import { Fits } from "./Fit";
import { useFlood } from "./flood";
import Pin from "./Pin";
import Portrait from "./Portrait";
import Roll from "./Roll";
import type { Asks } from "./Story";
import { addsTo, all, nextRate, partsOf, percent, rupees, sumOf } from "./sums";
import { PLACES, type Cart, type Piece, type Place } from "./types";
import { useOver } from "./useOver";
import { photosOf, ready, there, wearable, type OnHer, type Trio } from "./Worn";

/** Where a block comes from: a place on the screen, and where on it she wears the piece, if it is her photo and not its colour alone. */
export type Start = { rect: DOMRect; worn?: { x: number; y: number } };
/** What it opens from: the places of its pieces, and her, if she wears three of them there. */
export type Opening = null | { from: Map<string, Start>; her: OnHer | null };
/** The free chain: its name, one repeat of its links, and the shop's photograph of it. */
export type Gift = { name: string; link: string; ring: string; velvet: string };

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
const GiftBlock = ({ gift, sum, onMore }: { gift: Gift; sum: ReturnType<typeof sumOf>; /** To the pieces that make it hers. */ onMore?: () => void }) => {
  const box = useRef<HTMLElement>(null);
  const won = useRef<HTMLDivElement>(null);
  /* The moment it is earned: the last links turn to gold, then the block opens wide and shows her the chain. */
  const [hers, setHers] = useState(sum.chain);
  const low = useRef(0);
  useEffect(() => {
    if (hers === sum.chain) return;
    if (!sum.chain || calm()) return setHers(sum.chain);
    const t = window.setTimeout(() => {
      low.current = box.current!.clientHeight;
      setHers(true);
    }, 760);
    return () => clearTimeout(t);
  }, [sum.chain, hers]);
  useLayoutEffect(() => {
    if (!hers || !low.current) return;
    const wide = `${Math.min(240, innerHeight * 0.36)}px`;
    box.current!.animate([{ height: `${low.current}px`, easing: EASE }, { height: wide, offset: 0.2 }, { height: wide, offset: 0.78, easing: EASE }, { height: `${box.current!.clientHeight}px` }], 2300);
    low.current = 0;
    navigator.vibrate?.([10, 60, 16]);
  }, [hers]);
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
    <section ref={box} className="cl-gift" data-hers={hers || undefined} aria-label="Your free chain">
      <div className="cl-gift__way" aria-hidden={hers || undefined}>
        <p>
          <b>{sum.chain ? "It is yours" : `${rupees(sum.chainShort)} to go`}</b>{" "}
          <span>
            {sum.chain ? (
              `The ${gift.name}, worth ${rupees(CHAIN_GIFT.worth)}.`
            ) : (
              <>
                and the <Name long={gift.name} short="chain" /> is free.
              </>
            )}
            {!sum.chain && <small> Worth {rupees(CHAIN_GIFT.worth)}.</small>}
          </span>
        </p>
        <Links src={gift.link} ring={gift.ring} part={sum.chainPart} />
        {onMore && !sum.chain && (
          <button type="button" className="cl-gift__more" onClick={onMore} aria-label="See what makes the chain free">
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
              <path d="M2 4.2l4 4 4-4" />
            </svg>
          </button>
        )}
      </div>
      <div ref={won} className="cl-gift__won" aria-hidden={!hers || undefined}>
        <Pic src={gift.velvet} />
        <p>
          <Big>Free</Big>
          <span>
            {gift.name}, worth {rupees(CHAIN_GIFT.worth)},<br />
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
const Bag = ({ open, onClose, cart, ideas, chain, asks, onFit, onOpen, onCheckout, note }: {
  open: Opening;
  onClose: () => void;
  cart: Cart;
  /** What goes with it, best first; pieces already in the bag are left out here. */
  ideas: Piece[];
  chain: Gift;
  asks?: Asks;
  /** She asks whether a bracelet will fit. */
  onFit: (piece: Piece) => void;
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
  const stack = useRef<HTMLDivElement>(null);
  /* How high each block stood and where, before the last change. */
  const highs = useRef(new Map<string, [high: number, top: number]>());
  /* She as she came from the page, and the place of the piece that was put in last in here. */
  const came = useRef<OnHer | null>(null);
  const flies = useRef<OnHer | null>(null);
  const put = useRef<Place | null>(null);
  const chained = useRef(false);
  const dressed = useRef(false);
  /* A second tap of the same finger must not land on what has come to stand under it. */
  const free = useRef(0);

  useEffect(() => {
    if (open) {
      from.current = new Map(calm() ? [] : open.from);
      came.current = open.her;
      flies.current = open.her;
      put.current = null;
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

  /* With a piece for her ear, her neck and her hand in it she stands beside them, in all three: the ones she came in, or else the first of each. */
  const trio = useMemo(() => {
    const was = came.current?.trio;
    const t = was && PLACES.every((p) => cart.lines.some((l) => l.piece === was[p])) ? was : (Object.fromEntries(PLACES.map((p) => [p, cart.lines.find((l) => l.piece.place === p)?.piece])) as Partial<Trio>);
    return wearable(t) ? t : null;
  }, [cart.lines, here]); // eslint-disable-line react-hooks/exhaustive-deps
  const key = trio ? photosOf(trio).join() : "";
  const [photos, setPhotos] = useState("");
  const [not, setNot] = useState("");
  useEffect(() => {
    if (!here || !trio) return;
    let on = true;
    Promise.all(photosOf(trio).map(ready)).then(
      () => on && setPhotos(key),
      () => {},
    );
    return () => {
      on = false;
    };
  }, [here, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = trio && not !== key && (photos === key || photosOf(trio).every(there)) ? trio : null;
  /* They lie in the order of her: ear, neck, hand. */
  const rows = useMemo(() => {
    const firsts = set ? PLACES.map((p) => cart.lines.find((l) => l.piece === set[p])!) : [];
    return [...firsts, ...PLACES.flatMap((p) => cart.lines.filter((l) => l.piece.place === p && !firsts.includes(l)))];
  }, [cart.lines, set]);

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
    const before = opening ? new Map<string, [number, number]>() : highs.current;
    highs.current = new Map(blocks.map((b) => [b.dataset.key!, [b.offsetHeight, b.offsetTop]]));
    const settleHeights = () => {
      if (calm()) return;
      /* All of them grow or shrink at once, so on the way each stands where the ones over it leave it: only what is left of the step is moved. */
      let shift = 0;
      blocks.forEach((b) => {
        const [now, top] = highs.current.get(b.dataset.key!)!;
        const [was, wasTop] = before.get(b.dataset.key!) ?? [now, NaN];
        const step = wasTop - top - shift;
        shift += was - now;
        const time = { duration: 460, easing: EASE };
        if (was !== now) b.animate([{ height: `${was}px` }, { height: `${now}px` }], time);
        if (Math.abs(step) > 1) b.animate([{ transform: `translateY(${step}px)`, zIndex: 1 }, { transform: "none", zIndex: 1 }], time);
      });
    };
    /* The chain is won in here: it is brought into sight while it opens. */
    const hers = sumOf(cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity }))).chain;
    if (hers && !chained.current && !opening) el.querySelector(".cl-gift")?.scrollIntoView({ block: "nearest", behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
    chained.current = hers;
    delete stack.current?.dataset.off;
    /* So is she, when the piece that was just put in is the last she needed. */
    const whole = !!set;
    if (whole && !dressed.current && !opening && put.current) el.querySelector(".cl-bag__scroll")!.scrollTo({ top: 0, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
    dressed.current = whole;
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
      grow(b, start, flies.current ? 0 : i++ * 30);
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
  }, [here, rows]);

  const add = useCallback(
    (piece: Piece, adds: number, tile: HTMLElement) => {
      free.current = performance.now() + 500;
      navigator.vibrate?.(10);
      if (!calm()) from.current.set(piece.handle, { rect: tile.getBoundingClientRect() });
      flies.current = null;
      put.current = piece.place;
      cart.add([piece], [adds]);
    },
    [cart],
  );
  const remove = (piece: Piece, block: HTMLElement) => {
    free.current = performance.now() + 500;
    navigator.vibrate?.(8);
    flies.current = null;
    /* If there is another one for its place, she puts that on. */
    put.current = cart.lines.some((l) => l.piece !== piece && l.piece.place === piece.place) ? piece.place : null;
    if (calm()) return cart.remove(piece.handle);
    /* She takes it off: the pieces themselves come back to where she stood. */
    if (set && PLACES.some((p) => set[p] === piece)) stack.current!.dataset.off = "";
    block.style.overflow = "hidden";
    block.querySelectorAll(".cl-block__say, .cl-block__photo").forEach((e) => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: "ease", fill: "forwards" }));
    block.animate([{ height: `${block.offsetHeight}px` }, { height: "0px" }], { duration: 260, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = () => {
      highs.current = new Map([...box.current!.querySelectorAll<HTMLElement>(".cl-block")].map((b) => [b.dataset.key!, [b.offsetHeight, b.offsetTop]]));
      cart.remove(piece.handle);
    };
    /* The focus must not fall out of the bag with the block. */
    shut.current?.focus({ preventScroll: true });
  };

  /* On a short screen, and beside two pieces or more, what is offered lies in flat cards, so its price is never under the edge. */
  const [short, setShort] = useState(false);
  useEffect(() => {
    const q = matchMedia("(max-height: 720px)");
    const on = () => setShort(q.matches);
    on();
    q.addEventListener?.("change", on);
    return () => q.removeEventListener?.("change", on);
  }, []);

  /* Another bag, other offers: their row starts at its beginning again. */
  useLayoutEffect(() => {
    box.current?.querySelector(".cl-ideas")?.scrollTo({ left: 0, behavior: "instant" as ScrollBehavior });
  }, [cart.lines]);

  if (!here) return null;
  const lines = cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity, part: l.part }));
  const sum = sumOf(lines);
  const parts = new Map(partsOf(lines).map((n, i) => [lines[i].handle, n]));
  const held = new Set(cart.lines.map((l) => l.piece.handle));
  const rate = nextRate(sum.pieces);
  const others = ideas.filter((p) => !held.has(p.handle)).map((piece) => ({ piece, adds: addsTo(lines, piece) }));
  /* While the chain is not hers and one more piece can make it hers, only those that do are shown. */
  const able = rate === null && !sum.chain ? others.filter((o) => o.adds >= sum.chainShort) : [];
  const offers = (able.length ? able : others).slice(0, 10);
  const goes = sum.pieces === 0 ? "A few to start with" : sum.pieces === 1 ? "Goes with it" : "Goes with them";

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
        if (e.timeStamp < free.current && !(e.target as Element).closest(".cl-x")) e.stopPropagation();
      }}
    >
      <span className="cl-bag__white" aria-hidden="true" />
      <header className="cl-bag__head" data-rate={sum.rate > 0 || undefined} data-came={came.current ? "" : undefined}>
        <h2>
          Your bag{sum.pieces > 0 && <span>{sum.pieces}</span>}
          {sum.rate > 0 && (
            <em>
              extra {percent(sum.rate)} off {all(sum.pieces)}
            </em>
          )}
        </h2>
        {sum.rate > 0 && (
          <>
            <Big as="p">
              <Less value={sum.saves} />
            </Big>
            <small>than MRP</small>
          </>
        )}
        <button ref={shut} type="button" className="cl-x" onClick={onClose} aria-label="Close your bag">
          <Cross />
        </button>
      </header>
      <div className="cl-bag__scroll">
        {sum.pieces === 0 && <p className="cl-empty">Nothing in it yet. Any 2 pieces are extra 10% off, any 3 are extra 20% off.</p>}
        {/* The free chain comes first: it is what the best offer is about. */}
        {sum.pieces > 0 && rate === null && <GiftBlock gift={chain} sum={sum} onMore={offers.length ? () => box.current!.querySelector(".cl-next")!.scrollIntoView({ block: "end", behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" }) : undefined} />}
        <div ref={stack} className="cl-stack" data-set={set ? "" : undefined}>
        <ul className="cl-blocks" data-many={Math.min(3, cart.lines.length)} aria-label="In your bag">
          {rows.map(({ piece: p, quantity }) => (
            <li key={p.handle} className="cl-block" data-key={p.handle} style={fieldOf(p)}>
              <span className="cl-block__ground" />
              <button type="button" className="cl-block__photo" onClick={() => onOpen(p)} disabled={!p.jewel} aria-label={`Open ${p.name}`}>
                <Cut piece={p} />
              </button>
              <div className="cl-block__say">
                <b>{linesOf(p).name}</b>
                {p.check ? (
                  <Fits piece={p} short onFit={() => onFit(p)} />
                ) : (
                  linesOf(p).under && <small>{linesOf(p).under}</small>
                )}
                <span data-many={quantity > 1 || undefined}>
                  <Price now={parts.get(p.handle)!} piece={p} many={quantity} roll />
                  {quantity > 1 && ` · ${quantity} of them`}
                </span>
                <button type="button" className="cl-out" onClick={(e) => remove(p, e.currentTarget.closest<HTMLElement>(".cl-block")!)} aria-label={`Remove ${p.name}`}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        {set && <Portrait key={key} trio={set} from={flies.current} by={put.current} late={!first.current && !put.current && !flies.current} onNone={() => setNot(key)} />}
        </div>

        {offers.length > 0 && (
          <section className="cl-next" data-flat={sum.pieces > 1 || short || undefined} aria-label={goes}>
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
                goes
              )}
            </h3>
            <ul className="cl-ideas" tabIndex={0} aria-label="Pieces that go with it, swipe for more">
              {offers.map(({ piece: p, adds }) => (
                <li key={p.handle}>
                  <button type="button" style={fieldOf(p)} onClick={(e) => add(p, adds, e.currentTarget)} aria-label={`Add ${p.name}, ${rupees(adds)} more`}>
                    <span className="cl-tile">
                      <Cut piece={p} loading="lazy" />
                    </span>
                    <span className="cl-ideas__say">
                      <b>{p.name}</b>
                      {sizeOf(p) && <small>{sizeOf(p)}</small>}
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
          <p className="cl-small">
            Free delivery in 3–5 working days. Arrived faulty? Tell us within 7 days.
            {cart.lines.some((l) => l.piece.size) && " We do not exchange a wrong size, so do check yours."}
          </p>
          {asks && (
            <p className="cl-small">
              Naira Flore, Mumbai.{" "}
              <a href={asks.href} target="_blank" rel="noopener noreferrer">
                WhatsApp {asks.number}
              </a>
            </p>
          )}
        </div>
      </div>

      {sum.pieces > 0 && (
        <footer className="cl-sum">
          <div aria-live="polite">
            {/* What is crossed out here is what the lines cross out, added up. */}
            <p className="cl-sum__total">
              <span>Total</span>
              <span>
                {sum.saves > 0 && (
                  <small>
                    MRP <s>{rupees(sum.mrp)}</s>
                  </small>
                )}
                <Roll value={sum.total} />
              </span>
            </p>
            {/* With an offer on, what she saves is the headline of the bag. */}
            <p className="cl-sum__line">
              <span>{sum.saves > 0 && !sum.rate ? <b>You save {rupees(sum.saves)}</b> : "Free delivery"}</span>
              <span>{rupees(sum.online)} online, extra 5% off</span>
            </p>
          </div>
          <p className="cl-trust">
            <span>
              Shop <i aria-hidden="true">★</i> <span className="cl-sr">rated </span>
              {SHOP_RATING}/5<Name long={` · trusted by ${clientsLabel}`} />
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
