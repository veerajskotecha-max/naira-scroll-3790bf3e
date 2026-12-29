import { lazy, Suspense, useCallback, type ReactNode } from "react";
import { Tiles } from "../Tile";
import type { Asks, Piece } from "../types";
import Head from "../Head";
import { Foot } from "../Story";
import { useAdding } from "../useAdding";
import { useCalmCart } from "./cart";
import { useBook, type Book } from "./catalogue";
import { useFrame } from "./useFrame";
import "../calm.css";

const HomeWear = lazy(() => import("./HomeWear"));

/** What a page can be made of: the shop's pieces, tiles of some of them, and the try-on begun with one of them. */
type At = { book: Book; asks: Asks; tiles: (pieces: Piece[]) => ReactNode; wear: (handle: string, whole?: boolean) => ReactNode };

/** A page of its own with some of the shop's pieces on it, which go into the bag from there. */
const Some = ({ children }: { children: (at: At) => ReactNode }) => {
  const book = useBook();
  const cart = useCalmCart(book);
  const frame = useFrame({ book });
  const { open } = frame;
  const onOpen = useCallback((p: Piece) => open(p), [open]);
  const { held, sum, add, over } = useAdding({ cart, bag: frame.bag, onBag: frame.onBag, onOpen });
  return (
    <>
      <div className="ca ca--page">
        <Head count={sum.pieces} ways={frame.ways} asks={frame.asks} onBag={frame.onBag} onMenu={frame.onMenu} onFind={frame.onFind} onHome={frame.onHome} />
        {children({
          book,
          asks: frame.asks,
          tiles: (pieces) => <Tiles pieces={pieces} held={held} plain list onOpen={onOpen} onAdd={add} />,
          wear: (handle, whole) => (
            <div className="ca-home__try">
              <Suspense fallback={null}>
                <HomeWear
                  handle={handle}
                  whole={whole}
                  cart={cart}
                  onAdd={(pieces) => {
                    navigator.vibrate?.(10);
                    cart.add(pieces);
                    frame.onBag();
                  }}
                  onBag={frame.onBag}
                  onOpen={onOpen}
                />
              </Suspense>
            </div>
          ),
        })}
        <Foot asks={frame.asks} ways={frame.ways} />
        {over}
      </div>
      {frame.menu}
    </>
  );
};

export default Some;
