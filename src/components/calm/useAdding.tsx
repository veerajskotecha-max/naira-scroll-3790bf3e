import { useCallback, useEffect, useMemo, useState } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { heldOf, holds, ready } from "./bits";
import { Quick } from "./Choose";
import { allOf, nextRate, percent, rupees, sumOf } from "./sums";
import type { Cart, Piece } from "./types";

const STAYS = 5200; // so long what a piece has done for the bag is said

/**
 * Into the bag from a list, without leaving it: at once, or after its size has
 * been asked for. What it has done for the bag is said at the foot of the
 * screen. `over` is what stands over the page for it.
 */
export const useAdding = ({ cart, bag, onBag, onOpen }: { cart: Cart; /** The bag is open. */ bag: boolean; onBag: () => void; onOpen: (piece: Piece) => void }) => {
  const [quick, setQuick] = useState<Piece | null>(null);
  const [news, setNews] = useState(0);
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
  const on = news > 0 && !bag;
  return {
    held,
    sum,
    add,
    /** It is being said now what the last piece has done. */
    says: on,
    over: (
      <>
        <div className="ca-news" data-on={(on && sum.pieces > 0) || undefined} role="status" {...(on ? {} : { inert: "" })}>
          <p>
            <b>Added to your bag</b>
            <small>{more ? `One more: extra ${percent(more)} off ${allOf(sum.pieces + 1)}` : sum.chain ? `Extra ${percent(sum.rate)} off, and a free chain` : `Extra ${percent(sum.rate)} off. Free chain from ${rupees(CHAIN_GIFT.minimum)}`}</small>
          </p>
          <button type="button" onClick={onBag}>
            View bag
          </button>
        </div>
        <Quick open={quick} onClose={closeQuick} onAdd={(p) => leaveQuick(() => put(p))} />
      </>
    ),
  };
};
