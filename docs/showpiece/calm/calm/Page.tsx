import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import Bag, { type Gift } from "./Bag";
import { fetchInTurn, linesOf, lower, Price } from "./bits";
import { calm } from "./film";
import Fit, { Fits, type Others } from "./Fit";
import Head from "./Head";
import Jewel, { type JewelHandle } from "./Jewel";
import Photos from "./Photos";
import Slides, { type SlidesHandle } from "./Slides";
import Stones from "./Stones";
import { Boxed, Foot, Grid, Her, Know, Real, Said, Stays } from "./Story";
import { percent, rateAt, rupees } from "./sums";
import { PLACES, type Asks, type Cart, type Piece, type Place, type Words } from "./types";
import Wear, { wearable, type Look, type Pools, type Trio } from "./Wear";
import "./calm.css";

const bare = (): Look => ({ ear: {}, neck: {}, hand: {} });
const saving = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/*
  The whole of a product page. The first screen is the jewel, its name, its
  price and one button. Then: she wears it; how large it is; what to wear with
  it; whether it stays as it is; what there is to look up; the box it comes in;
  what customers say; the next pieces; and who is behind the shop.
*/
const Page = ({ piece, family, pools: all, ideas, chain, cart, asks, said, more, othersOf, box, children, onColour, onOpen, onMenu, onCheckout, checkoutNote }: {
  piece: Piece;
  /** The piece and its other colours. */
  family: Piece[];
  /** What to wear with it in the places it leaves open, best first. */
  pools: Pools;
  /** What goes with everything that is in the bag. */
  ideas: Piece[];
  chain: Gift;
  cart: Cart;
  /** Whom she can ask. */
  asks: Asks;
  /** What customers wrote, the most fitting first. */
  said: Words[];
  more: Piece[];
  /** The bracelets for a slimmer and for a wider wrist. */
  othersOf: (piece: Piece) => Others;
  /** The shop's photograph of the box every piece comes in. */
  box?: string;
  children?: ReactNode;
  onColour: (piece: Piece) => void;
  onOpen: (piece: Piece) => void;
  onMenu: () => void;
  onCheckout?: () => void;
  checkoutNote?: ReactNode;
}) => {
  const page = piece.family ?? piece.handle;
  const [look, setLook] = useState<Look>(bare);
  const [bag, setBag] = useState(false);
  const [fit, setFit] = useState<Piece | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const jewel = useRef<JewelHandle>(null);
  const slides = useRef<SlidesHandle>(null);
  const buy = useRef<HTMLButtonElement>(null);
  const addAll = useRef<HTMLButtonElement>(null);
  const wear = useRef<HTMLDivElement>(null);
  const real = useRef<HTMLDivElement>(null);
  /* What she tried on belongs to the page it was on. */
  useLayoutEffect(() => {
    setLook(bare());
    setReady(false);
  }, [page]);
  /* Once the first photo is there the next ones come, one after the other, so a tap finds them ready. */
  useEffect(() => {
    if (!ready || saving()) return;
    let on = true;
    const t = window.setTimeout(() => void fetchInTurn([family.length > 1 ? undefined : piece.whole.src, piece.her.near, ...family.flatMap((p) => [p.jewel?.src]), ...family.map((p) => p.her.near)], () => on), 400);
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [ready, family]); // eslint-disable-line react-hooks/exhaustive-deps

  /* The bar at the foot is there while neither of the two buttons is. */
  const [dock, setDock] = useState(false);
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const buttons = [buy.current!, addAll.current].filter((b): b is HTMLButtonElement => !!b);
    const io = new IntersectionObserver((list) => {
      list.forEach((e) => seen.set(e.target, e.isIntersecting));
      setDock(buttons.every((b) => seen.get(b) === false) && buy.current!.getBoundingClientRect().top < 0);
    });
    buttons.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [page]);

  const held = useMemo(() => new Set(cart.lines.map((l) => l.piece.handle)), [cart.lines]);
  const pools = useMemo<Pools>(() => Object.fromEntries(PLACES.filter((p) => p !== piece.place).map((p) => [p, (all[p] ?? []).filter(wearable)])), [all, piece.place]);
  const trio = useMemo(() => {
    if (!wearable(piece)) return null;
    const t = Object.fromEntries(PLACES.map((p) => [p, p === piece.place ? piece : pools[p]?.find((q) => q.handle === look[p].handle) ?? pools[p]?.[0]])) as Trio;
    return PLACES.every((p) => t[p]) ? t : null;
  }, [piece, pools, look]);
  const onLook = useCallback((place: Place, to: Look[Place]) => setLook((was) => ({ ...was, [place]: to })), []);

  /* The phone's own Back closes what lies over the page, not the page. */
  const { requestClose: closeBag, closeThen, releaseEntry } = useBackToClose("caBag", bag, setBag);
  const askFit = useCallback((on: boolean) => setFit((was) => (on ? was ?? (piece.check ? piece : null) : null)), [piece]);
  const { requestClose: closeFit, closeThen: leaveFit } = useBackToClose("caFit", !!fit, askFit);
  const view = useCallback((on: boolean) => setShown((was) => (on ? was ?? 0 : null)), []);
  const { requestClose: closePhotos } = useBackToClose("caPhotos", shown !== null, view);
  const photo = (of: "worn" | "close" | "whole") => setShown(Math.max(0, (piece.photos ?? []).findIndex((p) => p.of === of)));

  const add = (pieces: Piece[]) => {
    navigator.vibrate?.(10);
    cart.add(pieces);
    setBag(true);
  };
  /* While the stones turn, the first screen speaks of the colour that most of them have. */
  const [most, setMost] = useState(piece);
  const now = family.includes(most) ? most : piece;
  const mine = held.has(now.handle);
  const buyIt = () => (mine ? setBag(true) : add([now]));
  const { name, metal } = linesOf(now);
  /* The review she has just read a sentence of, beside the metal, comes last down here. */
  const heard = useMemo(() => [...said].sort((a, b) => Number(!!piece.quote && a.text.includes(piece.quote.text)) - Number(!!piece.quote && b.text.includes(piece.quote.text))), [said, piece.quote]);
  const count = cart.lines.reduce((n, l) => n + l.quantity, 0);
  const goTo = (el: HTMLElement | null) => el?.firstElementChild?.scrollIntoView({ behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });

  return (
    <div className="ca">
      <Head count={count} onBag={() => setBag(true)} onMenu={onMenu} onHome={() => window.scrollTo({ top: 0, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" })} />
      <main>
        <section className="ca-first" aria-label={piece.name}>
          {family.length > 1 ? (
            <Jewel key={page} ref={jewel} piece={piece} family={family} onColour={onColour} onLean={setMost} onTap={() => photo("close")} onReal={() => goTo(real.current)} onIn={() => setReady(true)} />
          ) : (
            <Slides key={page} ref={slides} piece={piece} onTap={photo} onIn={() => setReady(true)} />
          )}
          <div className="ca-first__foot">
            {family.length > 1 && <Stones family={family} piece={now} onShow={(p) => jewel.current?.show(p)} onColour={onColour} />}
            <h1 className="ca-h">
              {name}
              {metal && <span className="ca-sr">, {metal}</span>}
            </h1>
            <p className="ca-price">
              <Price piece={now} />
              {(now.pair || now.tone) && <small>{now.pair ? "the pair" : lower(now.tone)}</small>}
            </p>
            <p className="ca-small">
              {now.metal},{" "}
              {now.check ? (
                <Fits piece={now} small onFit={() => setFit(now)} />
              ) : (
                <button type="button" className="ca-link" onClick={() => slides.current?.real()}>
                  {lower(now.measure ?? now.fits)}
                </button>
              )}
            </p>
            <button ref={buy} type="button" className="ca-buy" onClick={buyIt}>
              {mine ? "View your bag" : "Add to bag"}
            </button>
            <button type="button" className="ca-first__more" onClick={() => goTo(wear.current)}>
              Free delivery · Cash on delivery · Extra {percent(rateAt(3))} off any 3
            </button>
          </div>
        </section>
        <Her piece={piece} onPhoto={() => photo("worn")} />
        <div ref={real}>{piece.real && <Real piece={piece} asks={asks} onFit={piece.check && (() => setFit(piece))} />}</div>
        <div ref={wear}>{trio && <Wear ref={addAll} piece={piece} trio={trio} pools={pools} look={look} bag={cart.lines} onLook={onLook} onAdd={add} onBag={() => setBag(true)} />}</div>
        {piece.stays && <Stays stays={piece.stays} quote={piece.quote} asks={asks} />}
        <Know key={page} piece={piece} asks={asks} />
        {box && <Boxed src={box} />}
        <Said key={`said-${page}`} said={heard} />
        <section className="ca-more" aria-label="More pieces">
          <h2 className="ca-h">More pieces</h2>
          <Grid pieces={more} onOpen={onOpen} />
        </section>
        <Foot asks={asks} />
        {children}
      </main>
      <div className="ca-dock" data-on={dock || undefined} {...(dock ? {} : { inert: "" })}>
        <p>
          <b>{name}</b>
          <span className="ca-price">
            {rupees(now.price)}
            {now.tone && <small>{lower(now.tone)}</small>}
          </span>
        </p>
        <button type="button" className="ca-buy" onClick={buyIt}>
          {mine ? "View bag" : "Add to bag"}
        </button>
      </div>
      <Photos shown={shown} piece={piece} onClose={closePhotos} />
      <Bag open={bag} onClose={closeBag} cart={cart} ideas={ideas} first={more} chain={chain} onFit={setFit} onOpen={(p) => closeThen(() => onOpen(p))} onCheckout={onCheckout && (() => void releaseEntry().then(onCheckout))} note={checkoutNote} />
      <Fit open={fit} asks={asks} othersOf={othersOf} onClose={closeFit} onOpen={(p) => leaveFit(() => (bag ? closeThen(() => onOpen(p)) : onOpen(p)))} />
    </div>
  );
};

export default Page;
