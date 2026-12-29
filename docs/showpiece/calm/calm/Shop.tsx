import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import All, { KINDS, type Card, type Kind, type View, type Word } from "./All";
import Bag, { type Gift } from "./Bag";
import { Quick } from "./Choose";
import { heldOf, holds, ready } from "./bits";
import { calm } from "./film";
import Fit, { type Others } from "./Fit";
import Head, { type Ways } from "./Head";
import { nextRate, percent, rupees, sumOf } from "./sums";
import type { Asks, Cart, Piece } from "./types";
import { allOf } from "./Wear";
import "./calm.css";

const STAYS = 5200; // so long what a piece has done for the bag is said

/** The whole shop, with the bag, the sizes and the filter over it. */
const Shop = ({ cards, words, marks, wide, kind, view, cart, ideas, chain, asks, othersOf, children, onKind, onView, onOpen, onMenu, onFind, onCheckout, checkoutNote }: {
  cards: Card[];
  words: Word[];
  marks: { say: string; key: string; mark: string }[];
  wide: Piece[];
  kind: Kind;
  view: View;
  cart: Cart;
  ideas: Piece[];
  chain: Gift;
  asks: Asks;
  othersOf: (piece: Piece) => Others;
  children?: ReactNode;
  onKind: (kind: Kind) => void;
  onView: (view: View) => void;
  onOpen: (piece: Piece) => void;
  onMenu: () => void;
  onFind: () => void;
  onCheckout?: () => void;
  checkoutNote?: ReactNode;
}) => {
  const [bag, setBag] = useState(false);
  const [sift, setSift] = useState(false);
  const [fit, setFit] = useState<Piece | null>(null);
  const [quick, setQuick] = useState<Piece | null>(null);
  const [news, setNews] = useState(0);
  const { requestClose: closeBag, closeThen, releaseEntry } = useBackToClose("caBag", bag, setBag);
  const { requestClose: closeSift } = useBackToClose("caSift", sift, setSift);
  const askFit = useCallback((on: boolean) => !on && setFit(null), []);
  const { requestClose: closeFit, closeThen: leaveFit } = useBackToClose("caFit", !!fit, askFit);
  const askQuick = useCallback((on: boolean) => !on && setQuick(null), []);
  const { requestClose: closeQuick, closeThen: leaveQuick } = useBackToClose("caQuick", !!quick, askQuick);
  useEffect(() => {
    if (!news) return;
    const t = window.setTimeout(() => setNews(0), STAYS);
    return () => clearTimeout(t);
  }, [news]);

  const held = useMemo(() => heldOf(cart.lines), [cart.lines]);
  const sum = useMemo(() => sumOf(cart.lines.map((l) => ({ ...l.piece, quantity: l.quantity }))), [cart.lines]);
  const more = nextRate(sum.pieces);
  const put = (piece: Piece) => {
    navigator.vibrate?.(10);
    cart.add([piece]);
    setNews((n) => n + 1);
  };
  const add = (piece: Piece, ask?: boolean) => {
    /* What is ticked off opens the bag. */
    if (!ask && holds(held, piece)) return setBag(true);
    const one = ask ? null : ready(piece);
    if (one) put(one);
    else setQuick(piece);
  };
  const ways = useMemo<Ways>(() => ({ of: KINDS, now: kind, onPick: (k) => onKind(k as Kind) }), [kind, onKind]);
  const now = calm() ? ("instant" as ScrollBehavior) : "smooth";
  return (
    <div className="ca">
      <Head count={sum.pieces} ways={ways} asks={asks} onBag={() => setBag(true)} onMenu={onMenu} onFind={onFind} onHome={() => window.scrollTo({ top: 0, behavior: now })} />
      <All ways={ways} cards={cards} words={words} marks={marks} wide={wide} kind={kind} view={view} held={held} count={news && !bag ? 0 : sum.pieces} asks={asks} sift={sift} onKind={onKind} onView={onView} onSift={(on) => (on ? setSift(true) : closeSift())} onOpen={onOpen} onAdd={add} onBag={() => setBag(true)} />
      {children}
      <div className="ca-news" data-on={(news > 0 && !bag && sum.pieces > 0) || undefined} role="status" {...(news > 0 && !bag ? {} : { inert: "" })}>
        <p>
          <b>Added to your bag</b>
          <small>{more ? `One more: extra ${percent(more)} off ${allOf(sum.pieces + 1)}` : sum.chain ? `Extra ${percent(sum.rate)} off, and a free chain` : `Extra ${percent(sum.rate)} off. Free chain from ${rupees(CHAIN_GIFT.minimum)}`}</small>
        </p>
        <button type="button" onClick={() => setBag(true)}>
          View bag
        </button>
      </div>
      <Quick open={quick} onClose={closeQuick} onAdd={(p) => leaveQuick(() => put(p))} />
      <Bag open={bag} onClose={closeBag} cart={cart} ideas={ideas} first={ideas.slice(0, 6)} chain={chain} onFit={setFit} onOpen={(p) => closeThen(() => onOpen(p))} onCheckout={onCheckout && (() => void releaseEntry().then(onCheckout))} note={checkoutNote} />
      <Fit open={fit} asks={asks} othersOf={othersOf} onClose={closeFit} onOpen={(p) => leaveFit(() => (bag ? closeThen(() => onOpen(p)) : onOpen(p)))} />
    </div>
  );
};

export default Shop;
