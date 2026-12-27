import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import Bag, { type Gift } from "./Bag";
import { chosenOf, fetchInTurn, firstPicks, heldOf, holds, linesOf, lower, plainly, Price, ready as asIs } from "./bits";
import Choose, { lacks, Marks, Quick, type Picks } from "./Choose";
import { calm } from "./film";
import Fit, { Fits, type Others } from "./Fit";
import Head, { type Ways } from "./Head";
import Jewel, { type JewelHandle } from "./Jewel";
import Photos from "./Photos";
import Reels from "./Reels";
import Shots from "./Shots";
import Slides, { Worn, type SlidesHandle } from "./Slides";
import Stones from "./Stones";
import { Foot, Her, Know, Press, Real, Said, Stays } from "./Story";
import { rupees } from "./sums";
import { Tiles } from "./Tile";
import Trust, { Pays, Rated, When } from "./Trust";
import { PLACES, type Asks, type Cart, type Piece, type Place, type Reel, type Words } from "./types";
import { useWide } from "./useWide";
import Wear, { suits, wearable, type Look, type Pools, type Trio } from "./Wear";
import "./calm.css";

const bare = (): Look => ({ ear: {}, neck: {}, hand: {} });
const saving = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/*
  The whole of a product page. The first screen is the jewel, its name, its
  price and the two buttons. Then what she wants to be sure of; she wears it;
  what customers say; who wrote about the shop; what to wear with it; the films
  it is in; how large it is; whether it stays as it is; what there is to look
  up; the next pieces; and who is behind the shop.
*/
const Page = ({ piece, family, pools: all, ideas, chain, cart, asks, said, reels, press, more, othersOf, ways, children, onColour, onOpen, onMenu, onHome, onBuy, onCheckout, checkoutNote }: {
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
  /** The shop's own films, the ones with this piece first. */
  reels?: Reel[];
  /** To the kinds of pieces, for the header on a computer. */
  ways?: Ways;
  /** The marks of those who wrote about the shop. */
  press?: { src: string; ar: number };
  children?: ReactNode;
  onColour: (piece: Piece) => void;
  onOpen: (piece: Piece) => void;
  onMenu: () => void;
  onHome: () => void;
  /** Straight to the payment page with this piece alone. */
  onBuy?: (piece: Piece) => void;
  onCheckout?: () => void;
  checkoutNote?: ReactNode;
}) => {
  const page = piece.family ?? piece.handle;
  const wide = useWide();
  /* The stones that turn under a thumb are cut out alike; the other colours change as a whole. */
  const turns = family.length > 1 && family.every((p) => p.jewel?.gaps);
  const [picks, setPicks] = useState<Picks>(() => firstPicks(piece));
  const [asked, setAsked] = useState(false);
  const [how, setHow] = useState(false);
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
  const alike = useRef<HTMLElement>(null);
  const heardOf = useRef<HTMLDivElement>(null);
  /* What she tried on belongs to the page it was on. */
  useLayoutEffect(() => {
    setLook(bare());
    setReady(false);
    setPicks(firstPicks(piece));
    setAsked(false);
    setHow(false);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Once the first photo is there the next ones come, one after the other, so a tap finds them ready. */
  useEffect(() => {
    if (!ready || saving()) return;
    let on = true;
    const t = window.setTimeout(() => void fetchInTurn([piece.her.near, turns ? undefined : piece.whole.src, ...family.flatMap((p) => [p.jewel?.src]), ...family.map((p) => p.her.near)], () => on), 400);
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
      setDock(buttons.every((b) => seen.get(b) === false));
    });
    buttons.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [page, wide]);

  /* While the stones turn, the first screen speaks of the colour that most of them have. */
  const [most, setMost] = useState(piece);
  const own = turns && family.includes(most) ? most : piece;
  const now = useMemo(() => chosenOf(own, picks), [own, picks]);
  /* In the colour or metal she has chosen, where there is a photograph of it. */
  const inIt = useMemo<Piece>(() => {
    const seen = piece.choice?.map((c, i) => c.of.find((o) => o.say === picks[i])).find((o) => o?.whole);
    /* Photographed only from the front, where all one sees is a bar of stones: then one of its other colours shows its shape. */
    const also = seen && seen.whole!.ar > 2.6 ? piece.choice!.flatMap((c) => c.of).find((o) => o.whole && o.whole.ar < 2) : undefined;
    /* With its sizes under it there is less room, so it may be smaller. */
    const sizes = piece.choice?.some((c) => c.name === "Size");
    const own = also ? { ...piece, turned: { whole: also.whole!, say: also.say }, jewel: { ...piece.jewel!, stand: { ...piece.jewel!.stand!, w: [0.1, piece.jewel!.stand!.w[1]] as [number, number], k: piece.jewel!.stand!.k * 0.88 } } } : piece;
    /* One that hangs down fills its picture to the foot, where the words are. */
    const tall = !!seen && seen.whole!.ar > 1.3;
    return !seen || seen.whole!.src === piece.whole.src ? own : { ...own, whole: seen.whole!, real: undefined, jewel: { ...piece.jewel!, src: seen.whole!.src, ar: 1.25, whole: true, fit: undefined, soft: undefined, stand: { w: [also ? 0.4 : sizes ? 0.55 : tall ? 0.3 : 0.78, 1.04], k: also ? 1.04 : sizes ? 1 : tall ? 0.72 : 0.9, ax: 0.5, x: 0.5, mid: sizes && !also ? 0.56 : tall ? 0.65 : 0.625 } } };
  }, [piece, picks]);
  const [told, setTold] = useState(false);
  const [quick, setQuick] = useState<Piece | null>(null);
  const askQuick = useCallback((on: boolean) => !on && setQuick(null), []);
  const { requestClose: closeQuick, closeThen: leaveQuick } = useBackToClose("caQuick", !!quick, askQuick);
  const held = useMemo(() => heldOf(cart.lines), [cart.lines]);
  const pools = useMemo<Pools>(() => Object.fromEntries(PLACES.filter((p) => p !== piece.place).map((p) => [p, (all[p] ?? []).filter((q) => (!wearable(piece) || (wearable(q) && suits(piece, q))) && !q.out && !q.pre && !q.choice).slice(0, 8)])), [all, piece]);
  const trio = useMemo(() => {
    const t = Object.fromEntries(PLACES.map((p) => [p, p === piece.place ? now : pools[p]?.find((q) => q.handle === look[p].handle) ?? pools[p]?.[0]])) as Trio;
    return PLACES.every((p) => t[p]) ? t : null;
  }, [piece, now, pools, look]);
  const onLook = useCallback((place: Place, to: Look[Place]) => setLook((was) => ({ ...was, [place]: to })), []);

  /* On a computer what she buys it with stays beside the photographs; where it is higher than the window, its foot does. */
  const side = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = side.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--tall", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, [page, wide]);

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
  /* Another piece than the one of this page, from one of the rows. */
  const put = (p: Piece) => {
    const one = asIs(p);
    if (holds(held, p)) setBag(true);
    else if (one) add([one]);
    else setQuick(p);
  };
  const mine = held.has(now.handle);
  const not = lacks(piece, picks);
  const buyIt = () => {
    if (mine) return setBag(true);
    if (!not) return add([now]);
    setAsked(true);
    buy.current?.scrollIntoView({ block: "center", behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  /* Bought at once: only this piece, and nothing of her bag is touched. */
  const buyNow = () => {
    if (not) return buyIt();
    if (onBuy) return onBuy(now);
    setTold(true);
    buy.current?.scrollIntoView({ block: "center", behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  const gone = piece.out ? "Ask for it on WhatsApp" : null;
  const buying = piece.pre ? "Pre-order" : mine ? "View your bag" : not ?? "Add to bag";
  /* The photograph shows another one than was chosen. */
  const unseen = piece.choice?.flatMap((c, i) => c.of.filter((o) => c.name !== "Size" && o.say === picks[i] && !o.whole && c.of.some((x) => x.whole)))[0];
  /* A ring whose size is to be chosen says that where the sizes stand. */
  const ring = piece.choice?.findIndex((c) => c.name === "Size") ?? -1;
  const tone = piece.choice?.flatMap((c, i) => c.of.filter((o) => o.say === picks[i])).find((o) => o.tone)?.tone;
  /* It comes in gold or in silver: then it is coated with one of them. */
  const coat = now.metal?.replace(/((?:18K )?gold) or rhodium/i, (_, gold) => (/^Silver/.test(now.chosen ?? picks[0] ?? "") ? "rhodium" : gold)).replace(/^r/, "R");
  const { name, metal } = linesOf(now);
  /* What was written about this very piece comes first, then what is about the same kind. */
  const heard = useMemo(() => {
    const kind = { ear: /earring|hoops|studs/i, neck: /pendant|necklace|chain/i, hand: /ring$|bracelet/i }[piece.place];
    const near = piece.place === "hand" ? (piece.check || /bracelet|bangle|cuff/i.test(piece.name) ? /bracelet/i : /\bring\b/i) : kind;
    const words = piece.name.toLowerCase().split(/\W+/).filter((w) => w.length > 4 && !/^(bracelet|necklace|earrings|pendant|hoops|studs|crystal)$/.test(w));
    const noun = /hoop|huggie/i.test(piece.name) ? "hoops" : /stud/i.test(piece.name) ? "studs" : /pendant/i.test(piece.name) ? "pendant" : null;
    const names = (r: Words) => (words.some((w) => r.on.toLowerCase().includes(w)) ? 2 : noun && r.on.toLowerCase().includes(noun) ? 1 : 0);
    return [...said].sort((a, b) => names(b) - names(a) || Number(near.test(b.on)) - Number(near.test(a.on)));
  }, [said, piece]);
  const count = cart.lines.reduce((n, l) => n + l.quantity, 0);
  const goTo = (el: HTMLElement | null) => el?.firstElementChild?.scrollIntoView({ behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });

  /* The parts of the page: under one another on a phone, side by side where there is room. */
  const stage = <Jewel key={page} ref={jewel} piece={piece} family={family} onColour={onColour} onLean={setMost} onTap={() => photo("close")} onReal={() => goTo(real.current)} onIn={() => setReady(true)} />;
  const foot = (
    <div className="ca-first__foot">
      {turns && <Stones family={family} piece={own} onShow={(p) => jewel.current?.show(p)} onColour={onColour} />}
      <Rated onTap={() => goTo(heardOf.current)} />
      <h1 className="ca-h">
        {name}
        {metal && <span className="ca-sr">, {metal}</span>}
      </h1>
      <p className="ca-price">
        <Price piece={now} off />
        <small>{[now.chosen ? plainly(piece, now.chosen, tone) : now.pair ? "the pair" : now.tone ? lower(now.tone) : !turns ? now.colour : undefined, "incl. GST"].filter(Boolean).join(", ")}</small>
      </p>
      {!turns && family.length > 1 && <Marks label="Colour" of={family.map((p) => ({ say: p.colour ?? p.name, mark: p.mark, out: p.out, p }))} now={piece.colour} onPick={({ p }) => onColour(p)} />}
      {piece.choice && <Choose piece={piece} picks={picks} missing={asked} how={how} onHow={() => setHow(true)} onPick={(p) => (setPicks(p), setAsked(false))} />}
      <p className="ca-small">
        {piece.out ? "Sold out for now" : piece.pre ? "Ships within 2 weeks" : unseen ? `The photograph shows it in another colour than ${unseen.say.toLowerCase()}` : coat}
        {!unseen && ring < 0 && (now.check || now.measure || now.fits) && ", "}
        {unseen || ring >= 0 ? null : now.check ? (
          <Fits piece={now} small onFit={() => setFit(now)} />
        ) : !(now.measure ?? now.fits) ? null : (
          <button type="button" className="ca-link" onClick={() => (piece.real?.cm ? slides.current?.real() : goTo(real.current))}>
            {lower(now.measure ?? now.fits)}
          </button>
        )}
      </p>
      {gone ? (
        <a ref={buy as unknown as React.Ref<HTMLAnchorElement>} className="ca-buy ca-buy--ask" href={asks.href} target="_blank" rel="noopener noreferrer">
          {gone}
        </a>
      ) : (
        <div className="ca-two">
          {!piece.pre && !not?.endsWith("sold out") && (
            <button type="button" className="ca-buy ca-buy--line" onClick={buyNow}>
              Buy now
            </button>
          )}
          <button ref={buy} type="button" className="ca-buy" data-gone={(!mine && not?.endsWith("sold out")) || undefined} onClick={piece.pre ? () => setTold(true) : buyIt}>
            {buying}
          </button>
        </div>
      )}
      {told && (
        <p className="ca-small" role="status">
          {checkoutNote}
        </p>
      )}
      {piece.out ? (
        <button type="button" className="ca-first__more" onClick={() => goTo(alike.current)}>
          See pieces like it
        </button>
      ) : (
        <>
          {!piece.pre && <When />}
          <Pays quiet />
        </>
      )}
    </div>
  );
  const sure = <Trust piece={now} assured={!piece.out && !piece.pre && !unseen && /3\s?years/.test(coat ?? "")} pieces={count + (mine ? 0 : 1)} asks={asks} onFit={now.check && (() => setFit(now))} />;
  const words = <Her piece={piece} chosen={now.chosen} bare={wide} onPhoto={() => photo("worn")} />;
  const heardAll = (
    <div ref={heardOf}>
      <Said key={`said-${page}`} said={heard} />
      {press && <Press {...press} />}
    </div>
  );
  const size = <div ref={real}>{piece.real && <Real piece={piece} asks={asks} onFit={piece.check && (() => setFit(piece))} />}</div>;
  const together = <div ref={wear}>{trio && !piece.out && !piece.pre && <Wear ref={addAll} piece={own} trio={trio} pools={pools} look={look} bag={cart.lines} lack={not} onLook={onLook} onAdd={(ps) => (not && ps.includes(now) ? buyIt() : add(ps))} onBag={() => setBag(true)} />}</div>;
  const films = !!reels?.length && <Reels own={now} reels={reels} held={held} onOpen={onOpen} onAdd={put} />;
  const lasts = piece.stays && <Stays stays={piece.stays} />;
  const know = <Know key={page} piece={piece} asks={asks} />;

  return (
    <div className="ca">
      <Head count={count} stay={count > 0} ways={ways} onBag={() => setBag(true)} onMenu={onMenu} onHome={onHome} />
      <main>
        {wide ? (
          <>
            <section className="ca-buying" aria-label={piece.name}>
              <Shots key={page} piece={own} first={inIt === piece ? undefined : inIt.jewel?.src} stage={turns && stage} onTap={setShown} onIn={() => setReady(true)} />
              <div className="ca-buying__side">
                <div ref={side}>
                  {foot}
                  {sure}
                </div>
              </div>
            </section>
            {words}
            {together}
            <div className="ca-pairs" data-one={!piece.real || undefined}>
              {size}
              <div>
                {lasts}
                {know}
              </div>
            </div>
            {heardAll}
            {films}
          </>
        ) : (
          <>
            <section className="ca-first" aria-label={piece.name}>
              {turns ? (
                stage
              ) : (
                <Slides key={page} ref={slides} piece={inIt} onTap={photo} onAll={() => setShown(0)} onIn={() => setReady(true)} />
              )}
              {turns && ready && own.her.near && (
                <button type="button" className="ca-peek" onClick={() => photo("worn")} aria-label={`${own.name}, worn. Open the photographs`}>
                  <Worn piece={own} />
                  <span aria-hidden="true">On her</span>
                </button>
              )}
              {foot}
            </section>
            {sure}
            {words}
            {heardAll}
            {size}
            {together}
            {films}
            {lasts}
            {know}
          </>
        )}
        <section ref={alike} className="ca-more" aria-label="More pieces">
          <h2 className="ca-h">More pieces</h2>
          <Tiles pieces={more} held={held} onOpen={onOpen} onAdd={put} />
        </section>
        <Foot asks={asks} />
        {children}
      </main>
      <div className="ca-dock" data-on={dock || undefined} {...(dock ? {} : { inert: "" })}>
        <p>
          <b className="ca-sr">{name}</b>
          <span className="ca-price">
            <Price piece={now} />
          </span>
          {now.chosen && <small>{now.chosen}</small>}
        </p>
        {gone ? (
          <a className="ca-buy ca-buy--ask" href={asks.href} target="_blank" rel="noopener noreferrer">
            WhatsApp us
          </a>
        ) : (
          <div className="ca-two">
            {!piece.pre && !not && (
              <button type="button" className="ca-buy ca-buy--line" onClick={buyNow}>
                Buy now
              </button>
            )}
            <button type="button" className="ca-buy" onClick={piece.pre ? () => (setTold(true), buy.current?.scrollIntoView({ block: "center" })) : buyIt}>
              {piece.pre ? "Pre-order" : mine ? "View bag" : not === "Choose your size" ? "Choose size" : not ?? "Add to bag"}
            </button>
          </div>
        )}
      </div>
      <Quick open={quick} onClose={closeQuick} onAdd={(p) => leaveQuick(() => add([p]))} />
      <Photos shown={shown} piece={piece} onClose={closePhotos} />
      <Bag open={bag} onClose={closeBag} cart={cart} ideas={ideas} first={more} chain={chain} onFit={setFit} onOpen={(p) => closeThen(() => onOpen(p))} onCheckout={onCheckout && (() => void releaseEntry().then(onCheckout))} note={checkoutNote} />
      <Fit open={fit} asks={asks} othersOf={othersOf} onClose={closeFit} onOpen={(p) => leaveFit(() => (bag ? closeThen(() => onOpen(p)) : onOpen(p)))} />
    </div>
  );
};

export default Page;
