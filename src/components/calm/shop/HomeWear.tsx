import { useMemo } from "react";
import { likeOf, matesOf, type Mate } from "../goes";
import type { Cart, Piece } from "../types";
import Wear from "../Wear";
import { index, useBook } from "./catalogue";
import { useFile } from "./files";

/** The try-on by itself, begun with one of the shop's pieces: it is fetched when she comes near it. */
const HomeWear = ({ handle, whole, cart, onAdd, onBag, onOpen }: { handle: string; /** With all of its set on. */ whole?: boolean; cart: Cart; onAdd: (pieces: Piece[]) => void; onBag: () => void; onOpen: (piece: Piece) => void }) => {
  const file = useFile(handle);
  const book = useBook(file ?? null);
  const piece = book.find(handle);
  const [mates, like] = useMemo(() => (file && piece ? [matesOf(file.kin, book.find, piece), likeOf(file.kin, book.find, piece)] : [{}, []]), [file, book, piece]);
  if (!file || !piece) return null;
  return <Wear whole={whole} piece={piece} model={index.model} mates={mates} like={like} bag={cart.lines} onAdd={onAdd} onBag={onBag} onOpen={({ whole }: Mate) => onOpen(whole)} />;
};

export default HomeWear;
