import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { SHOP_RATING } from "@/lib/trust";
import Bag, { type Gift, type Opening, type Start } from "./Bag";
import Band, { OwnBand, type Offer } from "./Band";
import { Cut, fetchInTurn, fieldOf, Less, Links, Pic, Say } from "./bits";
import { inBand } from "./film";
import Head from "./Head";
import Photos, { type Shown } from "./Photos";
import Roll from "./Roll";
import Stage, { HER, LOOK, type At, type StageHandle } from "./Stage";
import Stones, { type Spot } from "./Stones";
import { all, nextRate, percent, rupees, sharesOf, shareWith, sumOf } from "./sums";
import { PLACES, type Cart, type Piece, type Place } from "./types";
import Worn, { partOf, wearable, type Choice, type Spots, type Trio } from "./Worn";
import "./colour.css";

export type Pools = Partial<Record<Place, Piece[]>>;
type Look = Record<Place, { handle?: string; on: boolean }>;
const bare = (): Look => ({ ear: { on: false }, neck: { on: false }, hand: { on: false } });
const saving = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/*
  The whole of a product page: the stage, the story under it, the bar at the
  foot with the price and the one button, and the bag.
*/
const Page = ({ piece, family, pools, ideas, chain, cart, children, onColour, onOpen, onMenu, onCheckout, checkoutNote }: {
  piece: Piece;
  /** The piece and its other colours. */
  family: Piece[];
  /** What to wear with it in the places it leaves open, best first. */
  pools: Pools;
  /** What goes with everything that is in the bag. */
  ideas: Piece[];
  chain: Gift;
  cart: Cart;
  /** What stands under the film. It may open the piece's photographs. */
  children?: (openPhoto: (at: number, from: Spot) => void) => ReactNode;
  onColour: (piece: Piece) => void;
  onOpen: (piece: Piece, from?: HTMLElement) => void;
  onMenu: () => void;
  onCheckout?: () => void;
  checkoutNote?: ReactNode;
}) => {
  const [look, setLook] = useState<Look>(bare);
  const [at, setAt] = useState<At>(0);
  const [bag, setBag] = useState<Opening>(null);
  const [shown, setShown] = useState<Shown>(null);
  const [ready, setReady] = useState(false);
  const [calmed, setCalmed] = useState(false);
  const stage = useRef<StageHandle>(null);
  const spots = useRef<Spots>(() => null);
  const dock = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const page = piece.family ?? piece.handle;
  /* What she tried on belongs to the page it was on. */
  useLayoutEffect(() => {
    setLook(bare());
    setReady(false);
    setCalmed(false);
  }, [page]);

  /* Once the page is quiet, the other colours are fetched one after the other, so a tap finds them ready. */
  useEffect(() => {
    if (!ready || saving()) return;
    let on = true;
    const t = window.setTimeout(async () => {
      await fetchInTurn([piece.jewel?.door.table ? undefined : piece.her.duo, piece.her.on], () => on);
      if (on) setCalmed(true);
      await fetchInTurn(family.map((p) => p.jewel?.src), () => on);
    }, 500);
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [ready, family]); // eslint-disable-line react-hooks/exhaustive-deps

  /* The page behind everything, and the browser's own bar, take the colour too. */
  useEffect(() => {
    document.documentElement.style.setProperty("--page", piece.field);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", piece.field);
  }, [piece.field]);

  const held = useMemo(() => new Set(cart.lines.map((l) => l.piece.handle)), [cart.lines]);
  const index = (place: Place) => Math.max(0, (pools[place] ?? []).findIndex((p) => p.handle === look[place].handle));
  const picked = PLACES.filter((p) => p !== piece.place && look[p].on && pools[p]?.length).map((p) => pools[p]![index(p)]).filter((p) => !held.has(p.handle));
  const mine = held.has(piece.handle) ? [] : [piece];
  /* In the order she wears them, top to bottom, so the strips and the blocks of the bag stand in the same order. */
  const adding = [...mine, ...picked].sort((a, b) => PLACES.indexOf(a.place) - PLACES.indexOf(b.place));
  const inBag = cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity }));
  const before = sumOf(inBag);
  const after = sumOf([...inBag, ...adding]);
  const adds = after.total - before.total;
  /* What is crossed out beside it is what the lines cross out: the pieces' own prices once an offer is on, the MRP until then. */
  const was = after.rate > 0 ? after.goods - before.goods : after.mrp - before.mrp;
  const next = nextRate(after.pieces);

  /* What each open place offers, at the price it has once it is on. */
  const offers = useMemo(() => {
    const made: Partial<Record<Place, Offer[]>> = {};
    for (const place of PLACES) {
      if (place === piece.place) continue;
      const others = [...inBag, ...adding.filter((p) => p === piece || p.place !== place)];
      const without = sumOf(others).total;
      made[place] = (pools[place] ?? []).map((p) => {
        const sum = sumOf([...others, p]);
        return { piece: p, held: held.has(p.handle), share: shareWith(others, p), adds: sum.total - without, rate: sum.rate };
      });
    }
    return made;
  }, [pools, held, piece, look]); // eslint-disable-line react-hooks/exhaustive-deps

  const onAtBand = useCallback((place: Place, i: number) => setLook((was) => ({ ...was, [place]: { ...was[place], handle: pools[place]?.[i]?.handle } })), [pools]);
  const onToggle = useCallback((place: Place) => {
    navigator.vibrate?.(8);
    setLook((was) => ({ ...was, [place]: { ...was[place], on: !was[place].on } }));
  }, []);
  const onOpenBand = useCallback((p: Piece) => onOpen(p), [onOpen]);

  /* What she has on in each place: this piece, what is picked, or what is in her bag already. */
  const on = PLACES.map((place) => {
    if (place === piece.place) return piece;
    const p = pools[place]?.[index(place)];
    return p && (look[place].on || held.has(p.handle)) ? p : undefined;
  });
  const three = on.every(Boolean);
  const trio = useMemo(() => {
    const t = { ear: on[0], neck: on[1], hand: on[2] } as Partial<Trio>;
    return wearable(t) ? t : null;
  }, on); // eslint-disable-line react-hooks/exhaustive-deps
  /* And what else she can be shown in there: the other colours of this one, or the other suggestions. */
  const choices = useMemo(() => {
    const made: Partial<Record<Place, Choice[]>> = {};
    const own = held.has(piece.handle) ? piece.price : sharesOf([...inBag, ...adding])[inBag.length + adding.indexOf(piece)] ?? piece.price;
    for (const place of PLACES)
      made[place] = place === piece.place ? family.filter(partOf).map((p) => ({ piece: p, share: own, held: held.has(p.handle) })) : (offers[place] ?? []).filter((o) => o.piece.her.bust ?? partOf(o.piece));
    return made;
  }, [offers, family]); // eslint-disable-line react-hooks/exhaustive-deps
  const onChoose = useCallback(
    (place: Place, p: Piece) => {
      navigator.vibrate?.(8);
      if (place === piece.place) onColour(p);
      else setLook((was) => ({ ...was, [place]: { handle: p.handle, on: true } }));
    },
    [piece.place, onColour],
  );
  /* Their pictures come before she asks for them: hers first, then what is next to it. */
  const next2 = PLACES.flatMap((place) => (place === piece.place ? [piece] : [0, 1].map((n) => pools[place]?.[index(place) + n])));
  const ahead = next2.map((p) => p && partOf(p)).join();
  useEffect(() => {
    if (!calmed || at !== 2) return;
    let on = true;
    fetchInTurn(ahead.split(","), () => on);
    return () => {
      on = false;
    };
  }, [calmed, at, ahead]);

  const openBag = useCallback(() => setBag({ from: new Map() }), []);
  /* The phone's own Back closes the bag, not the page. */
  const setOpen = useCallback((on: boolean) => setBag((was) => (on ? was ?? { from: new Map() } : null)), []);
  const { requestClose: closeBag, closeThen, releaseEntry } = useBackToClose("clBag", !!bag, setOpen);

  /* A tap on the jewel opens the photograph with the whole piece on it, a tap on her the one where she wears it. */
  const setView = useCallback((on: boolean) => setShown((was) => (on ? was ?? { at: 0, from: { x: innerWidth / 2, y: innerHeight / 2 } } : null)), []);
  const { requestClose: closePhotos } = useBackToClose("clPhotos", !!shown, setView);
  const openPhoto = useCallback((i: number, from: Spot) => setShown({ at: i, from }), []);
  const tap = (from: Spot) => {
    const i = (piece.photos ?? []).findIndex((p) => p.of === (at === 0 ? "still" : "worn"));
    if (i >= 0) openPhoto(i, from);
  };
  const add = () => {
    if (!adding.length) return openBag();
    navigator.vibrate?.(12);
    /* Each strip of the triptych becomes its block in the bag. From anywhere else they rise out of the bar. */
    const bar = dock.current!.getBoundingClientRect();
    const from = new Map<string, Start>();
    adding.forEach((p) => {
      const strip = at === 2 ? stage.current?.bandRect(p.place) : null;
      if (strip && strip.bottom > 40 && strip.top < innerHeight - 60) {
        const f = inBand(p.her, p.place, strip.width, strip.height);
        const on_ = spots.current(p.place) ?? { x: strip.x + f.x + p.her.fx * f.w, y: strip.y + f.y + p.her.fy * f.w * p.her.ar };
        from.set(p.handle, { rect: strip, worn: { x: on_.x, y: Math.min(strip.bottom - 12, Math.max(strip.top + 12, on_.y)) } });
      } else from.set(p.handle, { rect: at === 0 && adding.length === 1 ? new DOMRect(bar.x, 0, bar.width, bar.bottom) : bar });
    });
    cart.add(adding);
    setLook((was) => ({ ear: { ...was.ear, on: false }, neck: { ...was.neck, on: false }, hand: { ...was.hand, on: false } }));
    setBag({ from });
  };

  const band = (place: Place, w: number, h: number) =>
    place === piece.place ? (
      <OwnBand piece={piece} w={w} h={h} share={sharesOf([...inBag, ...adding])[inBag.length + adding.indexOf(piece)] ?? piece.price} note={held.has(piece.handle) ? "In your bag" : undefined} onTap={tap} />
    ) : offers[place]?.length ? (
      <Band key={`${page}-${place}`} place={place} offers={offers[place]!} at={index(place)} on={look[place].on} w={w} h={h} awake={calmed} onAt={onAtBand} onToggle={onToggle} onOpen={onOpenBand} />
    ) : null;

  /* The best offer is reached: then the next thing to reach for is the free chain. */
  const best = after.rate > 0 && next === null;
  /* What stands under the film does not change with what is picked in it. */
  const story = useMemo(() => children?.(openPhoto), [children, openPhoto]);
  const label = !adding.length ? "Open your bag" : adding.length === 1 ? "Add to bag" : adding.length === 2 ? "Add both" : "Add all 3";

  return (
    <div ref={root} className="cl" style={fieldOf(piece)} data-light={piece.light || undefined}>
      <Head count={before.pieces} onBag={openBag} onMenu={onMenu} onHome={() => stage.current?.to(0)} />
      <h1 className="cl-sr">{piece.name}</h1>
      <Stage
        key={page}
        ref={stage}
        piece={piece}
        onAt={setAt}
        whole={three && !trio}
        over={(w, h) => <Worn key={page} trio={trio} own={piece} w={w} h={h} choices={choices} spots={spots} onChoose={onChoose} onOff={onToggle} />}
        onSwipe={
          family.length > 1
            ? (by, from) => {
                if (at !== 0) return false;
                const next = family[family.indexOf(piece) + by];
                if (!next) return false;
                navigator.vibrate?.(6);
                stage.current?.show(next, from);
                onColour(next);
                return true;
              }
            : undefined
        }
        onTap={tap}
        onIn={() => setReady(true)}
        foot={
          <>
            <div className="cl-foot__say">
              <div>
                <b key={piece.name}>{piece.name}</b>
                <span>{piece.made}</span>
                <span>
                  {piece.fits}
                  <span className="cl-foot__star">
                    <span aria-hidden="true">Shop ★ </span>
                    <span className="cl-sr">, the shop is rated </span>
                    {SHOP_RATING}/5
                  </span>
                </span>
              </div>
              <button type="button" className="cl-peek" onClick={() => stage.current?.to(HER)} aria-label="See it worn">
                <span>{ready && piece.peek && <Pic src={piece.peek} />}</span>
              </button>
            </div>
            {family.length > 1 && <Stones family={family} piece={piece} onShow={(p, from: Spot) => stage.current?.show(p, from)} onColour={onColour} />}
            {/* By keyboard the strips are screens away and out of sight, so there is a way straight to them. */}
            <button
              type="button"
              className="cl-skip"
              onClick={() => {
                stage.current?.to(LOOK);
                window.setTimeout(() => root.current?.querySelector<HTMLElement>("[data-now] .cl-slide__take")?.focus({ preventScroll: true }), 1100);
              }}
            >
              See what to wear with it
            </button>
          </>
        }
        head={
          <>
            {/* What it saves her against the same pieces one at a time, by which offer, and under it what comes next. */}
            <h2 className="cl-big" key={after.rate ? "less" : "with"}>
              {after.rate === 0 ? <Say>Wear it with</Say> : <Less value={after.off} />}
            </h2>
            <p>{after.rate === 0 ? "Any 2 pieces, extra 10% off." : `Extra ${percent(after.rate)} off ${all(after.pieces)}, already in the price.`}</p>
            <p>
              {after.rate === 0
                ? "Any 3 pieces, extra 20% off."
                : next
                  ? `One more makes it extra ${percent(next)} off ${all(after.pieces + 1)}.`
                  : after.chain
                    ? `The ${chain.name} is yours, free. Worth ${rupees(CHAIN_GIFT.worth)}.`
                    : `${rupees(after.chainShort)} more and the ${chain.name} is free.`}
            </p>
            {best && <Links src={chain.link} part={after.chainPart} />}
          </>
        }
        band={band}
      />
      <div ref={dock} className="cl-dock" data-solid={at > 0 || undefined}>
        {before.pieces > 0 && (
          <button type="button" className="cl-mini" onClick={openBag} aria-label={`Open your bag, ${before.pieces} ${before.pieces === 1 ? "piece" : "pieces"}`}>
            {cart.lines.slice(-3).map(({ piece: p }) => (
              <span key={p.handle} style={fieldOf(p)}>
                <Cut piece={p} />
              </span>
            ))}
          </button>
        )}
        <p className="cl-dock__sum" aria-live="polite">
          <span>
            <Roll value={adding.length ? adds : before.total} />
            {adding.length > 0 && was > adds && (
              <s>
                <span className="cl-sr">{after.rate > 0 ? "instead of " : "MRP "}</span>
                {rupees(was)}
              </s>
            )}
          </span>
          <small>{adding.length ? "Free delivery · COD" : "in your bag"}</small>
        </p>
        <button type="button" className="cl-buy" onClick={add}>
          <span>{label}</span>
        </button>
      </div>

      <main className="cl-story">{story}</main>

      <Photos shown={shown} piece={piece} onClose={closePhotos} />
      <Bag open={bag} onClose={closeBag} cart={cart} ideas={ideas} chain={chain} onOpen={(p) => closeThen(() => onOpen(p))} onCheckout={onCheckout && (() => void releaseEntry().then(onCheckout))} note={checkoutNote} />
    </div>
  );
};

export default Page;
