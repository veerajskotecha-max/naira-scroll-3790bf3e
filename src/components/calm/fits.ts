import { useSyncExternalStore } from "react";
import type { Piece } from "./types";

/*
  What she has found out about her wrist with the note, for as long as the
  shop is open: for each size of bracelet what its ends did. It is an answer
  about that size alone, and is never carried over to another one.
*/
export type Ends = "over" | "just" | "apart";
let told: Readonly<Record<string, Ends>> = {};
const heard = new Set<() => void>();
const hear = (f: () => void) => {
  heard.add(f);
  return () => void heard.delete(f);
};
const now = () => told;

export const tell = (piece: Piece, ends: Ends) => {
  told = { ...told, [piece.check!.size]: ends };
  heard.forEach((f) => f());
};
/** What came out for a piece, if she has asked. */
export const useTold = () => {
  const all = useSyncExternalStore(hear, now, now);
  return (piece: Piece) => (piece.check ? all[piece.check.size] : undefined);
};
