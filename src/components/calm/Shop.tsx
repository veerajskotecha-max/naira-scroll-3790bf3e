import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import All, { KINDS, type Card, type Kind, type View, type Word } from "./All";
import Head, { type Ways } from "./Head";
import type { Asks, Cart, Piece } from "./types";
import { useAdding } from "./useAdding";
import "./calm.css";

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
  const { held, sum, add, says, over } = useAdding({ cart, bag, onBag, onOpen });
  const ways = useMemo<Ways>(() => ({ of: KINDS, now: title ? undefined : kind, onPick: (k) => onKind(k as Kind) }), [kind, title, onKind]);
  return (
    <div className="ca">
      <Head count={sum.pieces} ways={ways} asks={asks} onBag={onBag} onMenu={onMenu} onFind={onFind} onHome={onHome} />
      <All ways={ways} cards={cards} words={words} marks={marks} wide={wide} kind={kind} title={title} view={chosen ?? view} held={held} count={says ? 0 : sum.pieces} asks={asks} sift={sift} onKind={onKind} onView={sift ? setChosen : onView} onSift={(on) => (on ? setSift(true) : closeSift())} onOpen={onOpen} onAdd={add} onBag={onBag}>
        {children}
      </All>
      {over}
    </div>
  );
};

export default Shop;
