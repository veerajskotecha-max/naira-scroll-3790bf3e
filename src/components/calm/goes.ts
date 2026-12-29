import { canBe, chosenOf, firstPicks } from "./bits";
import { PLACES, type Piece, type Place } from "./types";

/** The colour of the stones, by the shop's own name for the piece. */
export const HUES: Record<string, RegExp> = { green: /emerald(?!-cut)|verdant|vert-/, blue: /navy|sapphire|midnight/, red: /rouge/, pink: /pink|blush/, violet: /amethyst/, lilac: /lilac|amethyst/, clear: /crystal/, black: /noir/ };

/** How close two pieces are: 2, they are of the same design; 1, one matches the other; 0, they go together. */
export type Tie = 0 | 1 | 2;
/** A piece in the colour or metal in which it fits another. `whole`: with all there is to choose of it; what is chosen of that is in `picks`, and only a ring's size is still open. */
export type Mate = { key: string; tie: Tie; piece: Piece; whole: Piece; picks: (string | undefined)[] };
/** What to wear with a piece in every other place, best first. */
export type Mates = Partial<Record<Place, Mate[]>>;
/** The table of what belongs together. For a piece, or one of its colours ("handle~Gold"): what to wear with it in the other places, best first, "=" before a piece of the same design, "+" before one that matches; and, for a piece, what is like it, "=" before the same in another colour. */
export type Kin = Record<string, Partial<Record<Place | "like", string[]>> | undefined>;
type Find = (handle: string) => Piece | undefined;

/** A piece in this colour, or in the one she has seen it in last. */
export const mateIn = (whole: Piece, tie: Tie = 0, say?: string): Mate | null => {
  if (!whole.choice) return { key: whole.handle, tie, piece: whole, whole, picks: [] };
  const at = whole.choice.findIndex((c) => c.name !== "Size");
  const picks = firstPicks(whole).map((p, i) => (i === at && say ? say : p));
  const as = whole.choice[at]?.of.find((o) => o.say === picks[at]);
  if (at >= 0 && (!as || !canBe(whole, [], at, as.say))) return null;
  /* Only as she really can be seen in it. */
  if (as && !as.her?.lay && whole.her.in && !whole.her.in.includes(as.say)) return null;
  return { key: as ? `${whole.handle}~${as.say}` : whole.handle, tie, piece: chosenOf(whole, picks), whole, picks };
};
/** One entry of the table: that piece, in that colour. */
export const mateOf = (said: string, find: Find): Mate | null => {
  const tie = said[0] === "=" ? 2 : said[0] === "+" ? 1 : 0;
  const [handle, say] = (tie ? said.slice(1) : said).split("~");
  const whole = find(handle);
  /* Nothing is recommended that she cannot have at once. */
  if (!whole || whole.out || whole.pre) return null;
  return mateIn(whole, tie, say) ?? (say ? null : whole.choice?.find((c) => c.name !== "Size")?.of.map((o) => mateIn(whole, tie, o.say)).find(Boolean) ?? null);
};
const sure = <T,>(all: (T | null)[]) => all.filter((x): x is T => !!x);
const colourOf = (piece: Piece, picks: (string | undefined)[]) => picks.find((_, i) => piece.choice?.[i]?.name !== "Size");

/** What to wear with a piece, in the colour or metal chosen. */
export const matesOf = (kin: Kin, find: Find, piece: Piece, picks: (string | undefined)[] = firstPicks(piece)): Mates => {
  const say = colourOf(piece, picks);
  const of = kin[say ? `${piece.handle}~${say}` : piece.handle] ?? kin[piece.handle];
  return Object.fromEntries(PLACES.filter((p) => p !== piece.place && of?.[p]).map((p) => [p, sure(of![p]!.map((x) => mateOf(x, find)))]));
};
/** What is like a piece: its own other colours, the same design in further ones, then what looks like it. */
export const likeOf = (kin: Kin, find: Find, piece: Piece, picks: (string | undefined)[] = firstPicks(piece)): Mate[] => {
  const say = colourOf(piece, picks);
  const colours = piece.out || piece.pre ? [] : piece.choice?.find((c) => c.name !== "Size")?.of.filter((o) => o.say !== say).map((o) => mateIn(piece, 2, o.say)) ?? [];
  return sure([...colours, ...(kin[piece.handle]?.like ?? []).map((x) => mateOf(x, find))]);
};
/** For the bag: what matches a piece most closely, of every place one after the other; none of which a size has to be chosen. */
export const ideasOf = (mates: Mates): Piece[] => {
  const all = PLACES.flatMap((p) => (mates[p] ?? []).filter((m) => !openSize(m)).map((m, i) => ({ m, i })));
  return all.sort((a, b) => b.m.tie - a.m.tie || a.i - b.i).map(({ m }) => m.piece);
};
/** The sizes of a ring that is still to be chosen in one. */
export const openSize = ({ whole }: Mate) => whole.choice?.find((c) => c.name === "Size")?.of;
