import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import { OFFER_WORDS } from "@/lib/theOffer";
import { Adds, Flight, nod, outOf, wayOf, type Out } from "./Adds";
import { chosenOf, fetchInTurn, heldOf, herIn, holds, linesOf, listOf, openPicks, pageOf, plainly, Price, ready as asIs, To, want } from "./bits";
import Choose, { lacks, Marks, Quick, type Picks } from "./Choose";
import { calm, saving } from "./film";
import { likeOf, matesOf, type Kin, type Mate } from "./goes";
import Head, { type Ways } from "./Head";
import Jewel, { standWhole, type JewelHandle } from "./Jewel";
import MadeOf from "./MadeOf";
import Photos from "./Photos";
import Reels from "./Reels";
import Shots from "./Shots";
import Slides, { Worn } from "./Slides";
import Stones from "./Stones";
import { Foot, Her, Know, Press, Real, Said } from "./Story";
import Tickets from "./Tickets";
import { noteOf, Tiles } from "./Tile";
import { Rated, When } from "./Trust";
import type { Asks, Cart, Piece, Reel, Words } from "./types";
import { useWide } from "./useWide";
import Wear, { wearable, type Model } from "./Wear";
import "./calm.css";

/*
  The whole of a product page: photographs, a name, a price, buttons. The first
  screen is the jewel and what she buys it with; then the offers, as tickets;
  the lines that hold all there is to read, closed; she wears it; how large it is;
  what to wear with it; what customers say; who wrote about the shop; the films
  it is in; the next pieces; and who is behind the shop.
*/
/** The last of the photographs: its gift box. */
const ARRIVES = "How it arrives";
const MOST = 9; // so many of one piece the bag takes
const SEEN = 200; // so long the bag is seen to have it, before it opens, in milliseconds

const Page = ({ piece, family, model, kin, find, cart, asks, said, reels, press, more, ways, up, trailed, kept, children, onColour, onLook, onKeep, onOpen, onMenu, onFind, onHome, onBag }: {
  piece: Piece;
  /** The piece and its other colours. */
  family: Piece[];
  /** Her, on whom everything is tried on. */
  model: Model;
  /** What belongs together, and every piece by its handle. */
  kin: Kin;
  find: (handle: string) => Piece | undefined;
  cart: Cart;
  /** Whom she can ask. */
  asks: Asks;
  /** What customers wrote, the most fitting first. */
  said: Words[];
  more: Piece[];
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
  /** She has kept it for later. */
  kept?: boolean;
  children?: ReactNode;
  onColour: (piece: Piece) => void;
  /** The piece as it is chosen now, in this colour or metal. */
  onLook?: (piece: Piece, say: string) => void;
  onKeep?: (piece: Piece) => void;
  onOpen: (piece: Piece) => void;
  onMenu: () => void;
  onFind: () => void;
  onHome: () => void;
  onBag: () => void;
}) => {
  const page = piece.family ?? piece.handle;
  const wide = useWide();
  /* The stones that turn under a thumb are cut out alike; the other colours change as a whole. */
  const turns = family.length > 1 && family.every((p) => p.jewel?.gaps);
  const [picks, setPicks] = useState<Picks>(() => openPicks(piece));
  const [asked, setAsked] = useState(false);
  const [guide, setGuide] = useState(0); // how often she has asked for the size guide
  const [shown, setShown] = useState<number | null>(null);
  /* The page whose first photo is there. */
  const [begun, setBegun] = useState<string>();
  const ready = begun === page;
  const jewel = useRef<JewelHandle>(null);
  const buy = useRef<HTMLButtonElement>(null);
  const addAll = useRef<HTMLButtonElement>(null);
  const alike = useRef<HTMLElement>(null);
  const heardOf = useRef<HTMLDivElement>(null);
  const guideAt = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    setPicks(openPicks(piece));
    setAsked(false);
    setGuide(0);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Once the first photo is there the next ones come, one after the other, so a tap finds them ready: she in this colour, and the colours to the left and the right of it. */
  useEffect(() => {
    if (!ready || saving()) return;
    let on = true;
    const at = family.indexOf(piece);
    const beside = family.length > 1 ? [...new Set([1, -1].map((by) => family[(at + by + family.length) % family.length]))] : [];
    /* The small one goes into the bag with it. */
    const t = window.setTimeout(() => void fetchInTurn([piece.her.near, turns ? undefined : piece.whole.src, (piece.small ?? piece.whole).thumb, ...beside.map((p) => p.jewel?.src), ...beside.map((p) => (turns && p.her.peek) || p.her.near)], () => on), 400);
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [ready, piece, family]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const [reads, setReads] = useState(false); // the reviews, once she has asked for them
  const [quick, setQuick] = useState<Piece | null>(null);
  const askQuick = useCallback((on: boolean) => !on && setQuick(null), []);
  const { requestClose: closeQuick, closeThen: leaveQuick } = useBackToClose("caQuick", !!quick, askQuick);
  const held = useMemo(() => heldOf(cart.lines), [cart.lines]);
  /* What belongs to it, in the colour or metal she has chosen. */
  const says = piece.choice?.map((c, i) => (c.name === "Size" ? undefined : picks[i])).find(Boolean);
  const mates = useMemo(() => matesOf(kin, find, own, picks), [kin, find, own, says]); // eslint-disable-line react-hooks/exhaustive-deps
  const like = useMemo(() => likeOf(kin, find, own, picks), [kin, find, own, says]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const view = useCallback((on: boolean) => setShown((was) => (on ? was ?? 0 : null)), []);
  const { requestClose: closePhotos } = useBackToClose("caPhotos", shown !== null, view);
  const photo = (of: "worn" | "close" | "whole") => setShown(Math.max(0, ((turns ? piece : inIt).photos ?? []).findIndex((p) => (of === "close" && inIt.jewel?.whole ? p.src === inIt.whole.src : p.of === of))));

  /* What is on its way into the bag at this moment, and where it set out; the button says that it is added a little longer. Then the bag opens. */
  const [off, setOff] = useState<{ pieces: Piece[]; from: Out } | null>(null);
  const [done, setDone] = useState(false);
  const next = useRef(0);
  useEffect(() => () => clearTimeout(next.current), []);
  /* `by` is the button that was tapped. */
  const add = (pieces: Piece[], by?: Element | null) => {
    if (done) return;
    navigator.vibrate?.(10);
    /* One that is in there already goes in once more. */
    const there = (p: Piece) => cart.lines.find((l) => l.piece.handle === p.handle);
    if (by && pieces.every((p) => (there(p)?.quantity ?? 0) >= MOST)) return onBag();
    const more = by ? pieces.filter(there) : [];
    const fresh = pieces.filter((p) => !more.includes(p));
    more.forEach((p) => cart.set(p.handle, Math.min(MOST, there(p)!.quantity + 1)));
    if (fresh.length) cart.add(fresh);
    if (!by) return onBag();
    setDone(true);
    setOff({ pieces: pieces.slice(0, 3), from: outOf(by, wide || by === addAll.current ? null : document.querySelector(".ca-jewel")) });
    next.current = window.setTimeout(() => {
      setOff(null);
      nod();
      next.current = window.setTimeout(() => {
        onBag();
        next.current = window.setTimeout(() => setDone(false), 420);
      }, SEEN);
    }, wayOf(Math.min(3, pieces.length)));
  };
  /* Another piece than the one of this page, from one of the rows. */
  const put = (p: Piece) => {
    const one = asIs(p);
    if (holds(held, p)) onBag();
    else if (one) add([one]);
    else setQuick(p);
  };
  /* From the try-on to a piece's own page, in the colour she saw it in. */
  const see = ({ whole, picks }: Mate) => {
    const say = picks.find((p, i) => p && whole.choice![i].name !== "Size");
    if (say) want(whole, say);
    onOpen(whole);
  };
  const not = lacks(piece, picks);
  const buyIt = (by: Element) => {
    if (!not) return add([now], by);
    setAsked(true);
    buy.current?.scrollIntoView({ block: "center", behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  const gone = piece.out ? "Ask when it is back" : null;
  /* It always adds (the owner, 30 Dec 2026); a size that is still to be chosen is asked for where the sizes stand. */
  const spent = !!not?.endsWith("sold out");
  const buying = spent ? not! : "Add to bag";
  /* The photograph shows another one than was chosen. */
  const unseen = piece.choice?.flatMap((c, i) => c.of.filter((o) => c.name !== "Size" && o.say === picks[i] && !o.whole && c.of.some((x) => x.whole)))[0];
  /* A ring whose size is to be chosen says that where the sizes stand. */
  const ring = piece.choice?.findIndex((c) => c.name === "Size") ?? -1;
  const tone = piece.choice?.flatMap((c, i) => c.of.filter((o) => o.say === picks[i])).find((o) => o.tone)?.tone;
  const { name, metal } = linesOf(now);
  /* The colour she has chosen, and the wrist or the finger it fits, if that is not hers to choose: it stands there before she buys. */
  const colour = piece.choice?.map((c, i) => (c.name === "Size" ? undefined : picks[i])).find(Boolean);
  const of = [colour ? plainly(piece, colour, tone) : !turns && family.length > 1 ? now.colour : undefined, (piece.place === "hand" || piece.place === "ring") && ring < 0 && !piece.out ? noteOf(now) : undefined].filter((s): s is string => !!s);
  /* What was written about this very piece comes first, then what is about the same kind; of those equally close, the shorter ones. */
  const heard = useMemo(() => {
    const near = { ear: /earring|hoops|studs/i, neck: /pendant|necklace|chain/i, hand: /bracelet/i, ring: /\bring\b/i }[piece.place];
    const words = piece.name.toLowerCase().split(/\W+/).filter((w) => w.length > 4 && !/^(bracelet|necklace|earrings|pendant|hoops|studs|crystal)$/.test(w));
    const noun = /hoop|huggie/i.test(piece.name) ? "hoops" : /stud/i.test(piece.name) ? "studs" : /pendant/i.test(piece.name) ? "pendant" : null;
    const names = (r: Words) => (words.some((w) => r.on.toLowerCase().includes(w)) ? 2 : noun && r.on.toLowerCase().includes(noun) ? 1 : 0);
    return [...said].sort((a, b) => names(b) - names(a) || Number(near.test(b.on)) - Number(near.test(a.on)) || a.text.length - b.text.length);
  }, [said, piece]);
  const count = cart.lines.reduce((n, l) => n + l.quantity, 0);
  /* To a part of the page: it comes to stand under the header, where that is there then: it goes away on the way down and comes back on the way up. */
  const goTo = useCallback((at: RefObject<HTMLElement>) => {
    const el = at.current?.firstElementChild ?? at.current;
    if (!el) return;
    const head = document.querySelector<HTMLElement>(".ca-head")!;
    const y = el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).paddingTop);
    const over = head.dataset.wide || head.dataset.stay || y <= 0 ? head.offsetHeight : 0;
    window.scrollTo({ top: y + window.scrollY - over - 22, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  }, []);

  /* The parts of the page: under one another on a phone, side by side where there is room. */
  const stage = <Jewel key={page} ref={jewel} piece={piece} family={family} onColour={onColour} onLean={setMost} onTap={() => photo("close")} onIn={() => setBegun(page)} />;
  const foot = (
    <div className="ca-first__foot">
      {turns && <Stones family={family} piece={own} onShow={(p) => jewel.current?.show(p)} onColour={onColour} />}
      <Rated onTap={() => (setReads(true), goTo(heardOf))} />
      <h1 className="ca-h">
        {name}
        {metal && <span className="ca-sr">, {metal}</span>}
      </h1>
      <p className="ca-price">
        <Price piece={now} />
        {piece.out ? <em className="ca-gone">Sold out</em> : <small>incl. of all taxes</small>}
      </p>
      {!piece.out && <p className="ca-small ca-deal">{OFFER_WORDS.name}</p>}
      {of.length > 0 && (
        <p className="ca-small ca-of">
          {of.map((s) => (
            <span key={s}>{s[0].toUpperCase() + s.slice(1)}</span>
          ))}
        </p>
      )}
      {!turns && family.length > 1 && <Marks label="Colour" of={family.map((p) => ({ say: p.colour ?? p.name, mark: p.mark, out: p.out, to: pageOf(p), name: p.name, p }))} now={piece.colour} onPick={({ p }) => onColour(p)} />}
      {piece.choice && <Choose piece={piece} picks={picks} missing={asked && "Choose your size"} onHow={() => (setGuide((n) => n + 1), goTo(guideAt))} onPick={(p) => {
        /* Wherever she meets it again it is in the colour she saw it in last. */
        const said = piece.choice!.findIndex((c, i) => c.name !== "Size" && p[i] && p[i] !== picks[i]);
        if (said >= 0) {
          want(piece, p[said]!);
          onLook?.(piece, p[said]!);
        }
        setPicks(p);
        setAsked(false);
      }} />}
      {unseen && <p className="ca-small">Photographed in another colour</p>}
      <MadeOf piece={now} />
      {gone ? (
        <a ref={buy as unknown as React.Ref<HTMLAnchorElement>} className="ca-buy ca-buy--ask" href={asks.href} target="_blank" rel="noopener noreferrer">
          {gone}
        </a>
      ) : (
        <Adds ref={buy} say={buying} done={done} data-gone={spent || undefined} onClick={(e) => buyIt(e.currentTarget)} />
      )}
      {piece.out ? (
        <button type="button" className="ca-buy ca-buy--line" onClick={() => goTo(alike)}>
          See pieces like it
        </button>
      ) : (
        <When stock={!spent} />
      )}
    </div>
  );
  const below = (
    <>
      {!piece.out && <Tickets key={`offers-${page}`} price={now.price} />}
      <Know key={page} piece={piece} chosen={now.chosen} asks={asks} guide={guide} at={guideAt} />
    </>
  );
  const size = !!piece.real?.cm && <Real piece={inIt} />;
  const together = wearable(now) && <Wear key={page} ref={addAll} piece={now} model={model} mates={mates} like={like} bag={cart.lines} lack={not} done={done} onAdd={(ps) => (not && ps.includes(now) ? buyIt(addAll.current!) : add(ps, addAll.current))} onBag={onBag} onOpen={see} />;
  const heardAll = (
    <div ref={heardOf}>
      <Said key={`said-${page}`} said={heard} show={reads} />
      {press && <Press {...press} />}
    </div>
  );
  const films = !!reels?.length && <Reels own={now} reels={reels} held={held} onOpen={onOpen} onAdd={put} />;
  const back = (
    <button type="button" className="ca-back" onClick={up}>
      <svg viewBox="0 0 8 14" width="6" height="11" aria-hidden="true">
        <path d="M7 1 1 7l6 6" />
      </svg>
      {trailed ?? ways.now}
    </button>
  );
  const trail = (
    <nav className="ca-trail" aria-label="Where you are">
      {back}
      {onKeep && (
        <button type="button" className="ca-keep" aria-pressed={!!kept} onClick={() => (navigator.vibrate?.(8), onKeep(now))} aria-label={kept ? `Take ${piece.name} off your wishlist` : `Keep ${piece.name} in your wishlist`}>
          <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true">
            <path d="M10 16.6C6.2 13.8 3 11 3 7.6 3 5.3 4.7 3.7 6.7 3.7c1.4 0 2.6.8 3.3 2 .7-1.2 1.9-2 3.3-2 2 0 3.7 1.6 3.7 3.9 0 3.4-3.2 6.2-7 9z" />
          </svg>
        </button>
      )}
    </nav>
  );

  return (
    <div className="ca">
      {/* What is on its way is counted when it is in there. */}
      <Head count={count - (off ? off.pieces.length : 0)} stay={count > 0} ways={ways} asks={asks} onBag={onBag} onMenu={onMenu} onFind={onFind} onHome={onHome} />
      <main>
        {wide ? (
          <>
            {trail}
            <section className="ca-buying" aria-label={piece.name}>
              <Shots key={page} piece={turns ? own : inIt} colour={colour} first={inIt === piece ? undefined : inIt.jewel?.src} stage={turns && stage} onTap={setShown} onIn={() => setBegun(page)} />
              <div className="ca-buying__side">
                <div ref={side}>
                  {foot}
                  {below}
                </div>
              </div>
            </section>
            {together}
            {size}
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
                <Slides key={page} piece={inIt} colour={colour} onTap={photo} onOpen={setShown} onIn={() => setBegun(page)} />
              )}
              {turns && ready && own.her.near && (
                <button type="button" className="ca-peek" onClick={() => photo("worn")} aria-label={`${own.name}, worn. Open the photographs`}>
                  <Worn piece={own} small />
                </button>
              )}
              {foot}
            </section>
            {below}
            <Her piece={inIt} chosen={now.chosen} onPhoto={() => photo("worn")} />
            {size}
            {together}
            {heardAll}
            {films}
          </>
        )}
        <section ref={alike} className="ca-more" aria-label="More pieces">
          <h2 className="ca-h">More pieces</h2>
          <Tiles pieces={more} plain onOpen={onOpen} />
          <To className="ca-link ca-more__all" to={listOf(ways.now!)} onGo={() => ways.onPick(ways.now!)}>
            All {ways.now?.toLowerCase()}
          </To>
        </section>
        {children}
        <Foot asks={asks} ways={ways} />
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
          <Adds say={buying} done={done} data-gone={spent || undefined} onClick={(e) => buyIt(e.currentTarget)} />
        )}
      </div>
      {off && !calm() && <Flight pieces={off.pieces} from={off.from} />}
      <Quick open={quick} onClose={closeQuick} onAdd={(p) => leaveQuick(() => add([p]))} />
      <Photos shown={shown} piece={turns ? piece : inIt} onClose={closePhotos} />
    </div>
  );
};

export default Page;
