import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import All, { KINDS, type Card, type Kind, type View, type Word } from "./All";
import { Quick } from "./Choose";
import { heldOf, holds, ready } from "./bits";
import Head, { type Ways } from "./Head";
import { nextRate, percent, rupees, sumOf } from "./sums";
import type { Asks, Cart, Piece } from "./types";
import { allOf } from "./Wear";
import "./calm.css";

const STAYS = 5200; // so long what a piece has done for the bag is said
const same = (a: View, b: View) => a.on === b.on && a.stock === b.stock && a.sort === b.sort && `${a.words}|${a.tones}|${a.price?.over}|${a.price?.under}` === `${b.words}|${b.tones}|${b.price?.over}|${b.price?.under}`;

/** The whole shop, or a part of it, with the sizes and the filter over it. */
const Shop = ({ cards, words, marks, wide, kind, title, view, cart, asks, bag, children, onKind, onView, onOpen, onMenu, onFind, onHome, onBag }: {
  cards: Card[];
  words: Word[];
  marks: { say: string; key: string; mark: string }[];
  wide: Piece[];
  kind: Kind;
  /** What the page is called, where it is not a kind of pieces: "Office wear jewellery". */
  title?: string;
  view: View;
  cart: Cart;
  asks: Asks;
  /** The bag is open. */
  bag: boolean;
  children?: ReactNode;
  onKind: (kind: Kind) => void;
  onView: (view: View) => void;
  onOpen: (piece: Piece) => void;
  onMenu: () => void;
  onFind: () => void;
  onHome: () => void;
  onBag: () => void;
}) => {
  const [sift, setSift] = useState(false);
  const [quick, setQuick] = useState<Piece | null>(null);
  const [news, setNews] = useState(0);
  const { requestClose: closeSift } = useBackToClose("caSift", sift, setSift);
  /* What she picks in the filter is kept here for as long as it is open: written into the address at once, it would take the place of the step by which the phone's own Back closes it. */
  const [chosen, setChosen] = useState<View | null>(null);
  useEffect(() => {
    if (sift || !chosen) return;
    if (same(chosen, view)) setChosen(null);
    else onView(chosen);
  }, [sift]); // eslint-disable-line react-hooks/exhaustive-deps
  /* From then on the address says it. */
  useEffect(() => {
    if (!sift) setChosen(null);
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps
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
    if (!ask && holds(held, piece)) return onBag();
    /* Of what there is to choose of it there are no photographs here: its page has them. */
    if (piece.bare && piece.choice) return onOpen(piece);
    const one = ask ? null : ready(piece);
    if (one) put(one);
    else setQuick(piece);
  };
  const ways = useMemo<Ways>(() => ({ of: KINDS, now: title ? undefined : kind, onPick: (k) => onKind(k as Kind) }), [kind, title, onKind]);
  return (
    <div className="ca">
      <Head count={sum.pieces} ways={ways} asks={asks} onBag={onBag} onMenu={onMenu} onFind={onFind} onHome={onHome} />
      <All ways={ways} cards={cards} words={words} marks={marks} wide={wide} kind={kind} title={title} view={chosen ?? view} held={held} count={news && !bag ? 0 : sum.pieces} asks={asks} sift={sift} onKind={onKind} onView={sift ? setChosen : onView} onSift={(on) => (on ? setSift(true) : closeSift())} onOpen={onOpen} onAdd={add} onBag={onBag}>
        {children}
      </All>
      <div className="ca-news" data-on={(news > 0 && !bag && sum.pieces > 0) || undefined} role="status" {...(news > 0 && !bag ? {} : { inert: "" })}>
        <p>
          <b>Added to your bag</b>
          <small>{more ? `One more: extra ${percent(more)} off ${allOf(sum.pieces + 1)}` : sum.chain ? `Extra ${percent(sum.rate)} off, and a free chain` : `Extra ${percent(sum.rate)} off. Free chain from ${rupees(CHAIN_GIFT.minimum)}`}</small>
        </p>
        <button type="button" onClick={onBag}>
          View bag
        </button>
      </div>
      <Quick open={quick} onClose={closeQuick} onAdd={(p) => leaveQuick(() => put(p))} />
    </div>
  );
};

export default Shop;
