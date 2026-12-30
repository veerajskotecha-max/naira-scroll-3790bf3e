import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { linesOf, listOf, Own, pageOf, Pic, Price, To } from "./bits";
import Head, { type Ways } from "./Head";
import { calm } from "./film";
import Reels from "./Reels";
import { Foot, Press, Said } from "./Story";
import { rupees } from "./sums";
import { Tiles } from "./Tile";
import Offers, { Rated } from "./Trust";
import type { Asks, Cart, Piece, Reel, Words } from "./types";
import { useAdding } from "./useAdding";
import "./calm.css";

/** A photograph: its file, how high it is in its widths, and what is on it. */
export type Shot = { src: string; ar: number; say: string; /** Which part of it stays in sight where there is less room than it needs. */ at?: string };

/** What is made only when it is about to be seen. Its room is kept until then. */
const Near = ({ className, children }: { className: string; children: ReactNode }) => {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver((all) => all.some((e) => e.isIntersecting) && (setOn(true), io.disconnect()), { rootMargin: "900px 0px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className={className}>
      {on && children}
    </div>
  );
};

/** To a part of the page, under the header. */
const goTo = (at: RefObject<HTMLElement>) => {
  const el = at.current;
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
};

/*
  The home page: the jewellery, large, on white. One photograph and one button;
  what more than one brings; the four kinds of pieces; what sells best; the
  try-on; the films; what customers say; and the outfits made to measure. What
  there is to read is folded away at the end.
*/
const Home = ({ tops, kinds, best, from, said, press, films, tryOn, outfits, cart, ways, asks, bag, children, onKind, onOpen, onMenu, onFind, onHome, onBag }: {
  /** The first photograph; beside it, where there is room, two more. */
  tops: { shot: Shot; piece?: Piece; kind: string }[];
  kinds: { kind: string; shot: Shot }[];
  best: Piece[];
  /** The least a piece costs. */
  from?: number;
  said: Words[];
  press: { src: string; ar: number };
  films: Reel[];
  tryOn: (add: (pieces: Piece[]) => void) => ReactNode;
  outfits: { few: Shot; all: Shot };
  cart: Cart;
  ways: Ways;
  asks: Asks;
  /** The bag is open. */
  bag: boolean;
  children?: ReactNode;
  onKind: (kind: string) => void;
  onOpen: (piece: Piece) => void;
  onMenu: () => void;
  onFind: () => void;
  onHome: () => void;
  onBag: () => void;
}) => {
  const [reads, setReads] = useState(false); // the reviews, once she has asked for them
  const heard = useRef<HTMLDivElement>(null);
  const { held, sum, add, over } = useAdding({ cart, bag, onBag, onOpen });
  return (
    <div className="ca">
      <Head count={sum.pieces} ways={ways} asks={asks} onBag={onBag} onMenu={onMenu} onFind={onFind} onHome={onHome} />
      <main className="ca-home">
        <section className="ca-top" aria-label="Demi-fine jewellery">
          <ul className="ca-top__photos">
            {tops.map(({ shot, piece, kind }, i) => (
              <li key={shot.src}>
                <To to={piece ? pageOf(piece) : listOf(kind)} onGo={() => (piece ? onOpen(piece) : onKind(kind))} aria-label={piece ? `${piece.name}, MRP ${rupees(piece.price)}` : kind}>
                  <Pic src={shot.src} alt={shot.say} fetchPriority={i ? undefined : "high"} loading={i ? "lazy" : undefined} style={{ "--at": shot.at } as CSSProperties} />
                  {piece && !piece.out && (
                    <span className="ca-top__piece">
                      {linesOf(piece).name} <span className="ca-price"><Price piece={piece} /></span>
                    </span>
                  )}
                </To>
              </li>
            ))}
          </ul>
          <div className="ca-top__say">
            <h1 className="ca-h">Demi-fine jewellery</h1>
            <p className="ca-small">18K gold coated, anti-tarnish{from ? `. From ${rupees(from)}` : ""}</p>
            <Rated onTap={() => (setReads(true), goTo(heard))} />
            <To className="ca-buy" to={listOf("All")} onGo={() => onKind("All")}>
              Shop all
            </To>
            <p className="ca-small ca-top__brings">Free delivery · COD available</p>
          </div>
        </section>

        <Offers pieces={sum.pieces} chain={sum.chain} />

        <section className="ca-gates" id="jewellery" aria-label="Shop by kind">
          <h2 className="ca-sr">Shop by kind</h2>
          <ul>
            {kinds.map(({ kind, shot }) => (
              <li key={kind}>
                <To to={listOf(kind)} onGo={() => onKind(kind)} aria-label={kind}>
                  <Pic src={shot.src} alt={shot.say} loading="lazy" style={{ "--at": shot.at } as CSSProperties} />
                  <span className="ca-h">{kind}</span>
                </To>
              </li>
            ))}
          </ul>
        </section>

        <section className="ca-best" aria-label="Bestsellers">
          <h2 className="ca-h">Bestsellers</h2>
          <Tiles pieces={best} held={held} plain list onOpen={onOpen} onAdd={add} />
          <To className="ca-buy ca-buy--line" to={listOf("All")} onGo={() => onKind("All")}>
            Shop all
          </To>
        </section>

        <Near className="ca-home__try">
          {tryOn((pieces) => {
            navigator.vibrate?.(10);
            cart.add(pieces);
            onBag();
          })}
        </Near>

        {films.length > 0 && <Reels reels={films} held={held} onOpen={onOpen} onAdd={add} />}

        <div ref={heard}>
          <Said said={said} show={reads} />
          <Press {...press} />
        </div>

        <section className="ca-outfits" aria-label="Custom outfits">
          <h2 className="ca-h">Custom outfits</h2>
          <p className="ca-small">Stitched by hand, to your measurements</p>
          <Own asks={asks} to="/customize" tabIndex={-1} aria-hidden="true">
            <picture>
              <source media="(min-width: 700px)" srcSet={outfits.all.src} width={1000} height={Math.round(1000 * outfits.all.ar)} />
              <img src={outfits.few.src} alt="" width={1000} height={Math.round(1000 * outfits.few.ar)} loading="lazy" decoding="async" draggable={false} />
            </picture>
          </Own>
          <Own asks={asks} to="/customize" className="ca-buy ca-buy--line">
            See custom outfits
          </Own>
        </section>

        {children}
      </main>
      <Foot asks={asks} ways={ways} />
      {over}
    </div>
  );
};

export default Home;
