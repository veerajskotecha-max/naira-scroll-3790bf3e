import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { SHOP_RATING } from "@/lib/trust";
import Bag, { type Gift, type Opening, type Start } from "./Bag";
import Band, { OwnBand, type Offer } from "./Band";
import { Cut, fetchInTurn, fieldOf, Less, Links, Pic, Say } from "./bits";
import { inBand } from "./film";
import Fit, { Fits, type Others } from "./Fit";
import Head from "./Head";
import Photos, { type Shown } from "./Photos";
import Roll from "./Roll";
import Stage, { HER, LOOK, type At, type StageHandle } from "./Stage";
import Stones, { type Spot } from "./Stones";
import type { Asks } from "./Story";
import { addsTo, all, nextRate, partsOf, percent, rateAt, rupees, sumOf } from "./sums";
import { PLACES, type Cart, type Piece, type Place } from "./types";
import Worn, { NOWHERE, partOf, wearable, type Choice, type Spots, type Trio } from "./Worn";
import "./colour.css";

export type Pools = Partial<Record<Place, Piece[]>>;
/* `turn`: which one was put on first. `part`: what the total grew by with it. */
type Look = Record<Place, { handle?: string; on: boolean; turn?: number; part?: number }>;
const bare = (): Look => ({ ear: { on: false }, neck: { on: false }, hand: { on: false } });
const saving = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/*
  The whole of a product page: the stage, the story under it, the bar at the
  foot with the price and the one button, and the bag.
*/
const Page = ({ piece, family, pools, ideas, chain, cart, asks, othersOf, children, onColour, onOpen, onMenu, onCheckout, checkoutNote }: {
  piece: Piece;
  /** The piece and its other colours. */
  family: Piece[];
  /** What to wear with it in the places it leaves open, best first. */
  pools: Pools;
  /** What goes with everything that is in the bag. */
  ideas: Piece[];
  chain: Gift;
  cart: Cart;
  /** Whom she can ask, said in the bag too. */
  asks?: Asks;
  /** The bracelets for a slimmer and for a wider wrist. */
  othersOf: (piece: Piece) => Others;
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
  const atNow = useRef<At>(at);
  atNow.current = at;
  const [bag, setBag] = useState<Opening>(null);
  const [shown, setShown] = useState<Shown>(null);
  const [ready, setReady] = useState(false);
  const [calmed, setCalmed] = useState(false);
  const stage = useRef<StageHandle>(null);
  const spots = useRef<Spots>(NOWHERE);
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
      await fetchInTurn([piece.jewel?.door.table || piece.jewel?.door.polish ? undefined : piece.her.duo, piece.her.on], () => on);
      if (on) setCalmed(true);
      await fetchInTurn(family.flatMap((p) => [p.jewel?.src, p.jewel?.ground?.src, p.jewel?.shade]), () => on);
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
  /* In the order she put them on, so each keeps the price it was put on at. */
  const picked = PLACES.filter((p) => p !== piece.place && look[p].on && pools[p]?.length)
    .sort((a, b) => (look[a].turn ?? 0) - (look[b].turn ?? 0))
    .map((p) => pools[p]![index(p)])
    .filter((p) => !held.has(p.handle));
  const mine = held.has(piece.handle) ? [] : [piece];
  /* In the order she wears them, top to bottom, so the strips and the blocks of the bag stand in the same order. */
  const adding = [...mine, ...picked].sort((a, b) => PLACES.indexOf(a.place) - PLACES.indexOf(b.place));
  const bagged = cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity, part: l.part }));
  const kept = partsOf(bagged);
  const inBag = bagged.map((l, i) => ({ ...l, part: kept[i] }));
  const lines = [...inBag, ...mine.map((p) => ({ ...p, part: addsTo(inBag, p) })), ...picked.map((p) => ({ ...p, part: look[p.place].part }))];
  const before = sumOf(inBag);
  const after = sumOf(lines);
  const adds = after.total - before.total;
  /* What is crossed out beside it is what the pieces cross out, added up. */
  const was = after.mrp - before.mrp;
  const next = nextRate(after.pieces);

  /* What each place offers, and what the total grows by with it. */
  const offers = useMemo(() => {
    const made: Partial<Record<Place, Offer[]>> = {};
    for (const place of PLACES) {
      const others = [...inBag, ...[...mine, ...picked].filter((p) => p.place !== place)];
      made[place] = (place === piece.place ? family : pools[place] ?? []).map((p) => ({ piece: p, held: held.has(p.handle), adds: addsTo(others, p) }));
    }
    return made;
  }, [pools, held, piece, family, look]); // eslint-disable-line react-hooks/exhaustive-deps

  /* What each of them came to. Together with what is in the bag already they are the total. */
  const partsNow = partsOf(lines);
  const parts = useMemo(() => new Map(lines.map((l, i) => [l.handle, partsNow[i]])), [lines.map((l, i) => l.handle + partsNow[i]).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Puts a piece on her, changes it for another, or takes it off. What the total grows by with it is its number from then on, and the others keep theirs. With one less the offer is another one, and each is reckoned anew. */
  const turn = useRef(0);
  const wear = (place: Place, to?: Piece) => {
    const of = (p: Place) => (look[p].on ? pools[p]?.[index(p)]?.handle : undefined);
    const next = Object.fromEntries(PLACES.map((p) => [p, { ...look[p], part: to && parts.get(of(p) ?? "") }])) as Look;
    const addsOf = (handle?: string) => offers[place]?.find((o) => o.piece.handle === handle)?.adds ?? 0;
    const old = of(place);
    const from = old && !held.has(old) ? parts.get(old)! - addsOf(old) : 0;
    next[place] = { handle: to?.handle ?? look[place].handle, on: !!to, turn: look[place].on ? look[place].turn : ++turn.current, part: to && from + addsOf(to.handle) };
    setLook(next);
  };
  const act = useRef({ wear, look, at: (place: Place) => pools[place]?.[index(place)] });
  act.current = { wear, look, at: (place) => pools[place]?.[index(place)] };
  const onAtBand = useCallback(
    (place: Place, i: number) => {
      const p = pools[place]?.[i];
      if (p && act.current.look[place].on) act.current.wear(place, p);
      else setLook((was) => ({ ...was, [place]: { ...was[place], handle: p?.handle } }));
    },
    [pools],
  );
  const onToggle = useCallback((place: Place) => {
    navigator.vibrate?.(8);
    act.current.wear(place, act.current.look[place].on ? undefined : act.current.at(place));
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
  const choices = useMemo(() => Object.fromEntries(PLACES.map((place) => [place, (offers[place] ?? []).filter((o) => o.piece.her.bust ?? partOf(o.piece))])) as Partial<Record<Place, Choice[]>>, [offers]);
  const onChoose = useCallback(
    (place: Place, p: Piece) => {
      navigator.vibrate?.(8);
      if (place === piece.place) onColour(p);
      else act.current.wear(place, p);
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

  /* From the photo of her in all three she comes along: each strip under her becomes its block, and she goes to stand beside them. */
  const withHer = () => {
    const her = atNow.current === 2 ? spots.current.all() : null;
    const from = new Map<string, Start>();
    if (her) PLACES.forEach((place) => from.set(her.trio[place].handle, { rect: stage.current!.bandRect(place)! }));
    return { from, her };
  };
  const openBag = useCallback(() => setBag(withHer()), []); // eslint-disable-line react-hooks/exhaustive-deps
  /* The phone's own Back closes the bag, not the page. */
  const setOpen = useCallback((on: boolean) => setBag((was) => (on ? was ?? { from: new Map(), her: null } : null)), []);
  const { requestClose: closeBag, closeThen, releaseEntry } = useBackToClose("clBag", !!bag, setOpen);

  /* Will it fit? It opens over the page and over the bag, and Back closes it alone. */
  const [fit, setFit] = useState<Piece | null>(null);
  const askFit = useCallback((on: boolean) => setFit((was) => (on ? was ?? (piece.check ? piece : null) : null)), [piece]);
  const { requestClose: closeFit, closeThen: leaveFit } = useBackToClose("clFit", !!fit, askFit);

  /* A tap on the jewel opens the photograph with the whole piece on it, a tap on her the one where she wears it. */
  const setView = useCallback((on: boolean) => setShown((was) => (on ? was ?? { at: 0, from: { x: innerWidth / 2, y: innerHeight / 2 } } : null)), []);
  const { requestClose: closePhotos } = useBackToClose("clPhotos", !!shown, setView);
  const openPhoto = useCallback((i: number, from: Spot) => setShown({ at: i, from }), []);
  const tap = (from: Spot, her = true) => {
    const i = (piece.photos ?? []).findIndex((p) => p.of === (her ? "worn" : "still"));
    if (i >= 0) openPhoto(i, from);
  };
  const add = () => {
    if (!adding.length) return openBag();
    navigator.vibrate?.(12);
    /* Each strip of the triptych becomes its block in the bag. From anywhere else they rise out of the bar. */
    const bar = dock.current!.getBoundingClientRect();
    const { from, her } = withHer();
    if (!her) adding.forEach((p) => {
      const strip = at === 2 ? stage.current?.bandRect(p.place) : null;
      if (strip && strip.bottom > 40 && strip.top < innerHeight - 60) {
        const f = inBand(p.her, p.place, strip.width, strip.height);
        const on_ = spots.current.at(p.place) ?? { x: strip.x + f.x + p.her.fx * f.w, y: strip.y + f.y + p.her.fy * f.w * p.her.ar };
        from.set(p.handle, { rect: strip, worn: { x: on_.x, y: Math.min(strip.bottom - 12, Math.max(strip.top + 12, on_.y)) } });
      } else from.set(p.handle, { rect: at === 0 && adding.length === 1 ? new DOMRect(bar.x, 0, bar.width, bar.bottom) : bar });
    });
    const came = [...mine, ...picked];
    cart.add(came, came.map((p) => parts.get(p.handle)));
    setLook((was) => ({ ear: { ...was.ear, on: false }, neck: { ...was.neck, on: false }, hand: { ...was.hand, on: false } }));
    setBag({ from, her });
  };

  const band = (place: Place, w: number, h: number) =>
    place === piece.place ? (
      <OwnBand piece={piece} w={w} h={h} note={held.has(piece.handle) ? "In your bag" : undefined} onTap={tap} />
    ) : offers[place]?.length ? (
      <Band key={`${page}-${place}`} place={place} offers={offers[place]!} at={index(place)} on={look[place].on} w={w} h={h} awake={calmed} onAt={onAtBand} onToggle={onToggle} onOpen={onOpenBand} />
    ) : null;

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
        over={(w, h) => <Worn key={page} trio={trio} own={piece} w={w} h={h} choices={choices} parts={parts} spots={spots} onChoose={onChoose} onOff={onToggle} />}
        family={family}
        onColour={onColour}
        onTap={tap}
        onIn={() => setReady(true)}
        note={
          <>
            <b>{piece.name}</b>
            <span>{piece.fits}</span>
          </>
        }
        foot={
          <>
            <div className="cl-foot__say">
              <div>
                <b key={piece.name}>{piece.name}</b>
                <span>{piece.made}</span>
                <span>
                  {piece.check ? (
                    <Fits piece={piece} onFit={() => setFit(piece)} />
                  ) : (
                    <span className="cl-foot__fits">{piece.fits}</span>
                  )}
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
            {/* What it all comes to under the MRP. Then one line: the next offer over the strips, and over its ring how far it is to the free chain. */}
            <h2 className="cl-big" key={after.rate ? "less" : "with"} data-less={after.rate > 0 || undefined}>
              {after.rate === 0 ? <Say>Any 3</Say> : <Less value={after.saves} />}
              <span className="cl-any">{after.rate === 0 ? `extra ${percent(rateAt(3))} off` : "than MRP"}</span>
            </h2>
            <p>
              <span>{after.rate === 0 ? `Any 2, extra ${percent(rateAt(2))}` : next ? `One more, extra ${percent(next)}` : `Extra ${percent(after.rate)} off ${all(after.pieces)}`}</span>
              <span>{after.rate === 0 ? `Free chain from ${rupees(CHAIN_GIFT.minimum)}` : after.chain ? "Your chain is free" : `${rupees(after.chainShort)} to a free chain`}</span>
            </p>
            <Links src={chain.link} ring={chain.ring} part={after.chainPart} />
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
                <span className="cl-sr">MRP </span>
                {rupees(was)}
              </s>
            )}
          </span>
          {/* It changes once, when the strips come. */}
          <small key={at < 2 && !before.pieces ? "one" : "all"} data-late={at > 1 || undefined}>{!adding.length ? "in your bag" : at < 2 && !before.pieces ? `${rupees(after.online)} online, or COD` : "Free delivery · COD"}</small>
        </p>
        <button type="button" className="cl-buy" onClick={add}>
          <span>{label}</span>
        </button>
      </div>

      <main className="cl-story">{story}</main>

      <Photos shown={shown} piece={piece} onClose={closePhotos} />
      <Bag open={bag} onClose={closeBag} cart={cart} ideas={ideas} chain={chain} asks={asks} onFit={setFit} onOpen={(p) => closeThen(() => onOpen(p))} onCheckout={onCheckout && (() => void releaseEntry().then(onCheckout))} note={checkoutNote} />
      <Fit open={fit} asks={asks} othersOf={othersOf} onClose={closeFit} onOpen={(p) => leaveFit(() => (bag ? closeThen(() => onOpen(p)) : onOpen(p)))} />
    </div>
  );
};

export default Page;
