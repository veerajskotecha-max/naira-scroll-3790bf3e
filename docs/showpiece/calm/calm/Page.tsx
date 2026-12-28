import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import Bag, { type Gift } from "./Bag";
import { chosenOf, fetchInTurn, firstPicks, heldOf, herIn, holds, indian, inIndia, linesOf, lower, plainly, Price, ready as asIs, want } from "./bits";
import Choose, { lacks, Marks, Quick, type Picks } from "./Choose";
import { calm, saving } from "./film";
import Fit, { Fits, type Others } from "./Fit";
import { matching } from "./goes";
import Head, { type Ways } from "./Head";
import Jewel, { standWhole, type JewelHandle } from "./Jewel";
import Parts, { type Part } from "./Parts";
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
import Wear, { kitOf, wearable, type Look, type Model, type Pools, type Trio } from "./Wear";
import "./calm.css";

const bare = (): Look => ({ ear: {}, neck: {}, hand: {} });

/*
  The whole of a product page. The first screen is the jewel, its name, its
  price and the two buttons. Then what she wants to be sure of; she wears it;
  what customers say; who wrote about the shop; what to wear with it; the films
  it is in; how large it is; whether it stays as it is; what there is to look
  up; the next pieces; and who is behind the shop.
*/
/** The last of the photographs: its gift box. */
const ARRIVES = "How it arrives";

const Page = ({ piece, family, model, pools: all, ideas, chain, cart, asks, said, reels, press, more, othersOf, ways, up, trailed, children, onColour, onOpen, onMenu, onFind, onHome, onBuy, onCheckout, checkoutNote }: {
  piece: Piece;
  /** The piece and its other colours. */
  family: Piece[];
  /** Her, on whom everything is tried on. */
  model: Model;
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
  /** To the kinds of pieces; the one it belongs to is `now`. */
  ways: Ways;
  /** Up to the pieces of its kind, to the very spot she left if she came from there. */
  up: () => void;
  /** What that leads to, where it is not the pieces of its kind. */
  trailed?: string;
  /** The marks of those who wrote about the shop. */
  press?: { src: string; ar: number };
  children?: ReactNode;
  onColour: (piece: Piece) => void;
  onOpen: (piece: Piece) => void;
  onMenu: () => void;
  onFind: () => void;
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
  const offers = useRef<HTMLDivElement>(null);
  const filmed = useRef<HTMLDivElement>(null);
  const known = useRef<HTMLDivElement>(null);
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
    const as = piece.choice?.map((c, i) => c.of.find((o) => o.say === picks[i]));
    const seen = as?.find((o) => o?.whole);
    const her = herIn(piece.her, as?.find((o) => o?.her));
    /* As large as it is, in the photograph of this colour: the same height, where it was photographed a little otherwise. */
    const real = seen && piece.real && { ...piece.real, of: undefined, cm: piece.real.cm && +(piece.real.cm * (Math.abs(1 - piece.whole.ar / seen.whole!.ar) > 0.06 ? piece.whole.ar / seen.whole!.ar : 1)).toFixed(2) };
    /* Among the photographs the ones in this colour are the first. */
    const base = !seen || seen.whole!.src === piece.whole.src;
    const twin = as?.find((o) => o?.her)?.her!.twin;
    const dressed = (piece.photos ?? []).filter((p) => !twin || p.src !== twin).map((p) => (her !== piece.her && p.of === "worn" ? { ...p, src: her.on } : seen?.jewel && p.of === "close" ? { ...p, src: seen.jewel } : seen?.jewel && p.of === "whole" ? { ...p, src: seen.whole!.src, ar: 1.25 } : p));
    const mine = base || seen!.jewel ? undefined : dressed.find((p) => p.src === seen!.whole!.src) ?? { src: seen!.whole!.src, ar: 1.25, say: seen!.say, of: "whole" as const };
    /* Then she wears it; what shows another colour says which, and comes after that; a close-up of another colour is left out. */
    const other = piece.choice?.flatMap((c) => c.of).find((o) => o.whole?.src === piece.whole.src)?.say;
    const named = new Set(piece.choice?.flatMap((c) => c.of.map((o) => o.say)));
    const rest = dressed.filter((p) => p !== mine && p.of !== "close" && p.say !== "Close up").map((p) => (!other || p.of === "worn" || named.has(p.say) || /, in /.test(p.say) || /^On her/.test(p.say) ? p : p.of === "whole" && !dressed.some((q) => q.say === other) ? { ...p, say: other } : p.of === "whole" || p.of === "more" ? { ...p, say: /view/i.test(p.say) ? `${p.say}, in ${other.toLowerCase()}` : p.say } : p));
    /* Those of the other colours come after all of this one. */
    const chosen = piece.choice?.map((c, i) => (c.name === "Size" ? undefined : picks[i])).find(Boolean);
    const strange = ({ say }: { say: string }) => [...named].some((s) => s !== chosen && (say === s || say.toLowerCase().endsWith(`, in ${s.toLowerCase()}`)));
    const last = <T extends { say: string }>(all: T[]) => [...all].sort((a, b) => Number(a.say === ARRIVES) - Number(b.say === ARRIVES) || Number(strange(a)) - Number(strange(b)));
    const photos = last(mine ? [mine, ...rest.filter((p) => p.of === "worn"), ...rest.filter((p) => p.of !== "worn")] : dressed);
    /* Photographed only from the front, where all one sees is a bar of stones: then one of its other colours shows its shape. */
    const also = seen && seen.whole!.ar > 2.6 ? piece.choice!.flatMap((c) => c.of).find((o) => o.whole && o.whole.ar < 2) : undefined;
    const own = also ? { ...piece, turned: { whole: also.whole!, say: also.say } } : piece;
    if (seen && !base && seen.jewel) return { ...own, her, photos, real, pins: undefined, whole: seen.whole!, jewel: { ...piece.jewel!, src: seen.jewel } };
    const jewel = piece.jewel!;
    /* One whose chain runs out at the top of its photograph hangs from there. */
    if (base) return { ...own, her, photos, jewel: jewel.whole && !jewel.photo && piece.whole.box?.[1] > 0.05 ? { ...jewel, fit: undefined, stand: standWhole(piece.whole) } : jewel };
    return { ...own, her, photos, whole: seen!.whole!, real, pins: undefined, jewel: { ...jewel, src: seen!.whole!.src, ar: 1.25, whole: true, fit: undefined, soft: undefined, stand: seen!.whole!.box?.[1] > 0.05 ? standWhole(seen!.whole!) : jewel.stand } };
  }, [piece, picks]);
  const [told, setTold] = useState(false);
  const [shows, setShows] = useState(false); // the details, once she has asked for them
  const [quick, setQuick] = useState<Piece | null>(null);
  const askQuick = useCallback((on: boolean) => !on && setQuick(null), []);
  const { requestClose: closeQuick, closeThen: leaveQuick } = useBackToClose("caQuick", !!quick, askQuick);
  const held = useMemo(() => heldOf(cart.lines), [cart.lines]);
  const kit = kitOf(piece);
  const says = piece.choice?.map((c, i) => (c.name === "Size" ? undefined : picks[i])).find(Boolean);
  const goes = useMemo(() => matching(piece, says), [piece, says]);
  const pools = useMemo<Pools>(() => Object.fromEntries(PLACES.filter((p) => p !== piece.place && !(kit && p === "ear")).map((p) => [p, goes((all[p] ?? []).filter((q) => !kitOf(q) && (!wearable(piece) || wearable(q)) && !q.out && !q.pre && !q.choice)).slice(0, 8)])), [all, piece, kit, goes]);
  const trio = useMemo(() => {
    const t = Object.fromEntries(PLACES.map((p) => [p, p === piece.place || (kit && p === "ear") ? now : pools[p]?.find((q) => q.handle === look[p].handle) ?? pools[p]?.[0]])) as Trio;
    return PLACES.every((p) => t[p]) ? t : null;
  }, [piece, now, pools, look, kit]);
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
  const photo = (of: "worn" | "close" | "whole") => setShown(Math.max(0, ((turns ? piece : inIt).photos ?? []).findIndex((p) => (of === "close" && inIt.jewel?.whole ? p.src === inIt.whole.src : p.of === of))));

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
  const gone = piece.out ? "Ask when it is back" : null;
  const buying = piece.pre ? "Pre-order" : mine ? "View your bag" : not ?? "Add to bag";
  /* The photograph shows another one than was chosen. */
  const unseen = piece.choice?.flatMap((c, i) => c.of.filter((o) => c.name !== "Size" && o.say === picks[i] && !o.whole && c.of.some((x) => x.whole)))[0];
  /* A ring whose size is to be chosen says that where the sizes stand. */
  const ring = piece.choice?.findIndex((c) => c.name === "Size") ?? -1;
  const tone = piece.choice?.flatMap((c, i) => c.of.filter((o) => o.say === picks[i])).find((o) => o.tone)?.tone;
  /* It comes in gold or in silver: then it is coated with one of them. */
  const silver = /^Silver/.test(now.chosen ?? picks[0] ?? "");
  const coat = now.metal?.replace(/((?:18K )?gold) or rhodium/i, (_, gold) => (silver ? "rhodium" : gold)).replace(silver ? /(?:18K )?gold coated, /i : /^$/, "").replace(/^r/, "R");
  const { name, metal } = linesOf(now);
  /* It comes in sizes, and a wrong one stays with her: said where she decides. */
  const strict = piece.place === "hand" && !!(piece.sized || now.check || /\d/.test(now.fits ?? "") || ring >= 0);
  /* What the price is for. */
  const of = now.chosen ? plainly(piece, now.chosen, tone) : now.pair ? "the pair" : now.tone ? lower(now.tone) : !turns ? now.colour : undefined;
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
  /* To a part of the page: it comes to stand under what is at the top then. The header comes back on the way up. */
  const goTo = useCallback((at: RefObject<HTMLElement>) => {
    const el = at.current;
    if (!el) return;
    const inner = el.firstElementChild ?? el;
    /* A photograph as wide as the page comes to stand right under the bars, whole. */
    const whole = !document.querySelector(".ca-head[data-wide]") && el.querySelector("[data-land]");
    const y = whole ? whole.getBoundingClientRect().top : inner.getBoundingClientRect().top + parseFloat(getComputedStyle(inner).paddingTop);
    const over = [".ca-parts", ".ca-head"].map((s) => document.querySelector<HTMLElement>(s)!).reduce((n, bar) => n + (bar.matches(".ca-head:not([data-wide])") && y > 0 && !bar.dataset.stay ? 0 : bar.offsetHeight), 0);
    window.scrollTo({ top: y + window.scrollY - over - (whole ? 0 : at === offers ? 8 : 22), behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  }, []);

  /* The parts of the page: under one another on a phone, side by side where there is room. */
  const stage = <Jewel key={page} ref={jewel} piece={piece} family={family} onColour={onColour} onLean={setMost} onTap={() => photo("close")} onReal={() => goTo(real)} onIn={() => setReady(true)} />;
  const foot = (
    <div className="ca-first__foot">
      {turns && <Stones family={family} piece={own} onShow={(p) => jewel.current?.show(p)} onColour={onColour} />}
      <Rated onTap={() => goTo(heardOf)} />
      <h1 className="ca-h">
        {name}
        {metal && <span className="ca-sr">, {metal}</span>}
      </h1>
      <p className="ca-price">
        <Price piece={now} off={!piece.out} />
        {piece.out && <em className="ca-gone">Sold out</em>}
        <small>{[of && of[0].toUpperCase() + of.slice(1), piece.out ? undefined : "incl. GST"].filter(Boolean).join(", ")}</small>
      </p>
      {!turns && family.length > 1 && <Marks label="Colour" of={family.map((p) => ({ say: p.colour ?? p.name, mark: p.mark, out: p.out, p }))} now={piece.colour} onPick={({ p }) => onColour(p)} />}
      {piece.choice && <Choose piece={piece} picks={picks} missing={asked} how={how} onHow={() => setHow(true)} onPick={(p) => {
        /* Wherever she meets it again it is in the colour she saw it in last. */
        const said = piece.choice!.findIndex((c, i) => c.name !== "Size" && p[i] && p[i] !== picks[i]);
        if (said >= 0) want(piece, p[said]!);
        setPicks(p);
        setAsked(false);
      }} />}
      <p className="ca-small">
        {piece.out ? coat ?? "Sold out for now" : unseen ? `The photograph shows it in another colour than ${unseen.say.toLowerCase()}` : coat}
        {!unseen && ring < 0 && (now.check || now.measure || now.fits) && ", "}
        {unseen || ring >= 0 ? null : now.check ? (
          <Fits piece={now} small onFit={() => setFit(now)} />
        ) : !(now.measure ?? now.fits) ? null : (
          <button type="button" className="ca-link" onClick={() => (piece.real?.cm && !piece.real.of && !piece.long ? slides.current?.real() : goTo(real))}>
            {(wide ? indian : inIndia)(lower(now.measure ?? now.fits)!)}
          </button>
        )}
        {strict && !piece.out && <strong className="ca-strict">Check your {ring >= 0 || piece.sized ? "size" : "wrist"} first: a wrong size cannot be exchanged</strong>}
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
        <button type="button" className="ca-buy ca-buy--line" onClick={() => goTo(alike)}>
          See pieces like it
        </button>
      ) : (
        <>
          {piece.pre ? (
            <p className="ca-when">
              Free delivery, ships <b>within 2 weeks</b>
            </p>
          ) : (
            <When />
          )}
          <Pays quiet />
        </>
      )}
    </div>
  );
  const sure = <Trust piece={now} assured={!unseen && /3\s?years/.test(coat ?? "")} pieces={count + (mine ? 0 : 1)} asks={asks} onFit={now.check && (() => setFit(now))} />;
  const words = <Her piece={inIt} chosen={now.chosen} bare={wide} onPhoto={() => photo("worn")} />;
  const heardAll = (
    <div ref={heardOf}>
      <Said key={`said-${page}`} said={heard} />
      {press && <Press {...press} />}
    </div>
  );
  const size = <div ref={real}>{piece.real && <Real piece={inIt} asks={asks} wider={now.check && othersOf(now).wide} onOpen={onOpen} onFit={piece.check && (() => setFit(piece))} />}</div>;
  const together = <div ref={wear}>{trio && <Wear ref={addAll} piece={own} model={model} trio={trio} pools={pools} look={look} bag={cart.lines} lack={not} onLook={onLook} onAdd={(ps) => (not && ps.includes(now) ? buyIt() : add(ps))} onBag={() => setBag(true)} />}</div>;
  const films = !!reels?.length && (
    <div ref={filmed}>
      <Reels own={now} reels={reels} held={held} onOpen={onOpen} onAdd={put} />
    </div>
  );
  const lasts = piece.stays && <Stays stays={silver && inIt !== piece ? { ...piece.stays, ask: "Will it keep its colour?", photo: undefined } : piece.stays} />;
  const know = (
    <div ref={known}>
      <Know key={page} piece={piece} asks={asks} show={shows} plain={wide} />
    </div>
  );
  const tried: Part | false = !!trio && { say: "Try it on", at: wear };
  const reviews: Part = { say: "Reviews", at: heardOf };
  const reel: Part | false = !!films && { say: "Reels", at: filmed };
  const sizes: Part | false = !!piece.real && { say: "Size", at: real };
  const parts = (wide ? [tried, sizes ? { say: "Size & details", at: real } : { say: "Details", at: known }, reviews, reel] : [{ say: piece.out || piece.pre ? "Delivery" : "Offers", at: offers }, reviews, sizes, tried, reel, { say: "Details", at: known }]).filter((p): p is Part => !!p);
  const to = (at: RefObject<HTMLElement>) => (goTo(at), /details/i.test(parts.find((p) => p.at === at)!.say) && setShows(true));
  const back = (
    <button type="button" className="ca-back" onClick={up}>
      <svg viewBox="0 0 8 14" width="6" height="11" aria-hidden="true">
        <path d="M7 1 1 7l6 6" />
      </svg>
      {trailed ?? ways.now}
    </button>
  );
  const bar = <Parts of={parts} end={alike} back={wide && back} onGo={to} />;
  const trail = (
    <nav className="ca-trail" aria-label="Where you are">
      {back}
      {/* On a computer the parts of the page are named on the first screen, too. */}
      {wide && (
        <ul aria-label="On this page">
          {parts.map((p) => (
            <li key={p.say}>
              <button type="button" onClick={() => to(p.at)}>
                {p.say}
              </button>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );

  return (
    <div className="ca">
      <Head count={count} stay={count > 0} ways={ways} onBag={() => setBag(true)} onMenu={onMenu} onFind={onFind} onHome={onHome} />
      <main>
        {wide ? (
          <>
            {trail}
            <section className="ca-buying" aria-label={piece.name}>
              <Shots key={page} piece={turns ? own : inIt} colour={picks.find((s, i) => s && piece.choice?.[i]?.name !== "Size")} first={inIt === piece ? undefined : inIt.jewel?.src} stage={turns && stage} onTap={setShown} onIn={() => setReady(true)} />
              <div className="ca-buying__side">
                <div ref={side}>
                  {foot}
                  {sure}
                </div>
              </div>
            </section>
            {bar}
            {words}
            {together}
            <div className="ca-pairs" data-one={!piece.real || undefined}>
              <div>
                {size}
                {lasts}
              </div>
              {know}
            </div>
            {heardAll}
            {films}
          </>
        ) : (
          <>
            <section className="ca-first" aria-label={piece.name}>
              {trail}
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
            {bar}
            <div ref={offers}>{sure}</div>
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
          <button type="button" className="ca-link ca-more__all" onClick={() => ways.onPick(ways.now!)}>
            All {ways.now?.toLowerCase()}
          </button>
        </section>
        <Foot asks={asks} ways={ways} />
        {children}
      </main>
      <div className="ca-dock" data-on={dock || undefined} {...(dock ? {} : { inert: "" })}>
        <p>
          <b className="ca-sr">{name}</b>
          <span className="ca-price">
            <Price piece={now} />
          </span>
          {(gone || now.chosen) && <small>{gone ? "Sold out" : now.chosen}</small>}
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
      <Photos shown={shown} piece={turns ? piece : inIt} onClose={closePhotos} />
      <Bag open={bag} onClose={closeBag} cart={cart} ideas={ideas} first={more} chain={chain} onFit={setFit} onOpen={(p) => closeThen(() => onOpen(p))} onCheckout={onCheckout && (() => void releaseEntry().then(onCheckout))} note={checkoutNote} />
      <Fit open={fit} asks={asks} othersOf={othersOf} onClose={closeFit} onOpen={(p) => leaveFit(() => (bag ? closeThen(() => onOpen(p)) : onOpen(p)))} />
    </div>
  );
};

export default Page;
