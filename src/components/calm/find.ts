import type { Piece } from "./types";

/** A piece and every word it can be looked for by. */
export type Entry = { piece: Piece; words: string };
/** What was found; `as`: the word it was taken for, when what she typed is none; `note`: what there is to say about it. */
export type Found = { pieces: Piece[]; as?: string; note?: string; /** The words themselves, for the colour a piece is shown in. */ asked: string[] };

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** One entry of the shop's list: its name comes first, so what is called so stands before what only has it. */
export const entryOf = (piece: Piece, more: string[]): Entry => ({ piece, words: ` ${plain(piece.name)} | ${plain(more.join(" "))} ` });

/* What else shoppers here call it. */
const ALSO: Record<string, string> = {
  tops: "studs", bali: "hoops", baali: "hoops", huggy: "huggies", kada: "bangles", kadas: "bangles", kadaa: "bangles", bangel: "bangles",
  locket: "pendant", mala: "necklace", haar: "necklace", anguthi: "ring", solitare: "solitaire", golden: "gold", white: "clear", zircon: "clear", cz: "clear", diamond: "clear", diamonds: "clear",
  purple: "violet", lilac: "violet", blush: "pink", navy: "blue", turquoise: "aqua", maroon: "red", ruby: "red", sapphire: "blue", moti: "pearl", dil: "heart", water: "waterproof",
};
const NOTES: Record<string, string> = { diamond: "No diamonds here. These have clear stones.", diamonds: "No diamonds here. These have clear stones." };

const stem = (w: string) => (w.length > 3 ? w.replace(/s$/, "") : w);
/** How many letters are wrong, missing, too many or in each other's place. */
const apart = (a: string, b: string) => {
  let two: number[] = [];
  let one = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + Number(a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    two = one;
    one = row;
  }
  return one[b.length];
};

/** The pieces that have every word she has typed, or its beginning, "rings" as well as "ring"; those with all of them in their name first. A word the shop does not have is taken for the one it is nearest to. */
export const find = (list: Entry[], ask: string): Found => {
  const typed = plain(ask).split(" ").filter(Boolean);
  if (!typed.length) return { pieces: [], asked: [] };
  const all = list.map((e) => e.words).join("");
  const known = (w: string) => all.includes(` ${stem(w)}`);
  let said = false;
  const asked = typed.map((w) => {
    if (known(w)) return w;
    if (ALSO[w]) return ALSO[w];
    if (w.length < 4) return w;
    /* The shop's words, the most used first, so that "braclet" is a bracelet. */
    const often = new Map<string, number>();
    all.split(" ").forEach((x) => x.length > 3 && often.set(x, (often.get(x) ?? 0) + 1));
    const near = [...often, ...Object.keys(ALSO).map((x) => [x, 0] as [string, number])]
      .map(([x, n]) => ({ x, n, by: Math.min(apart(stem(w), stem(x)), apart(stem(w), x.slice(0, stem(w).length)) + 0.5) }))
      .filter((c) => c.by <= (w.length > 6 ? 2 : 1.5) && c.x[0] === w[0])
      .sort((a, b) => a.by - b.by || b.n - a.n)[0];
    if (!near) return w;
    said = true;
    return ALSO[near.x] ?? near.x;
  });
  const keys = asked.map((w) => ` ${stem(w)}`);
  const has = (words: string) => keys.every((w) => words.includes(w));
  const named = (e: Entry) => Number(has(e.words.split("|")[0]));
  const there = (e: Entry) => Number(!e.piece.out);
  const pieces = list
    .filter((e) => has(e.words))
    .sort((a, b) => there(b) - there(a) || named(b) - named(a))
    .map((e) => e.piece);
  return { pieces, asked: asked.map(stem), as: said && pieces.length ? asked.join(" ") : undefined, note: typed.map((w) => NOTES[w]).find(Boolean) };
};
