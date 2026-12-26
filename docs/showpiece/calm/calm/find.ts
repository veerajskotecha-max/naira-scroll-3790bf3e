import type { Piece } from "./types";

/** A piece and every word it can be looked for by. */
export type Entry = { piece: Piece; words: string };

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** One entry of the shop's list: its name comes first, so what is called so stands before what only has it. */
export const entryOf = (piece: Piece, more: string[]): Entry => ({ piece, words: ` ${plain(piece.name)} | ${plain(more.join(" "))} ` });

/** The pieces that have every word she has typed, or its beginning, "rings" as well as "ring"; those with all of them in their name first. */
export const find = (list: Entry[], ask: string): Piece[] => {
  const asked = plain(ask).split(" ").filter(Boolean).map((w) => ` ${w.length > 3 ? w.replace(/s$/, "") : w}`);
  if (!asked.length) return [];
  const has = (words: string) => asked.every((w) => words.includes(w));
  const found = list.filter((e) => has(e.words));
  const named = (e: Entry) => Number(has(e.words.split("|")[0]));
  const there = (e: Entry) => Number(!e.piece.out);
  return found.sort((a, b) => there(b) - there(a) || named(b) - named(a)).map((e) => e.piece);
};
