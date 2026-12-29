import raw from "@/data/calm/told.json?raw";
import type { Piece, Words } from "../types";

/*
  What customers wrote (word for word from data/reviewWall, which films.test.ts
  watches over), and the stills of the shop's own films with the pieces that are
  in them.
*/
type Told = { reviews: Words[]; reels: { place: number; cover: string; of: string[] }[] };
export const told = JSON.parse(raw) as Told;

/* What was written about the same kind of piece comes first. */
type Where = Pick<Piece, "place">;
const KIND: Record<string, (p: Where) => boolean> = {
  "Blush cluster ring": (p) => p.place === "ring",
  "Pearl drop studs": (p) => p.place === "ear",
  "Solitaire pendant and studs": (p) => p.place === "neck",
  "Baguette bracelet and two pairs of hoops": (p) => p.place === "ear" || p.place === "hand",
};
/** All of them, as they stand in the shop's own list. */
export const said: Words[] = told.reviews;
export const saidOf = (p: Where): Words[] => [...told.reviews].sort((a, b) => Number(KIND[b.on]?.(p) ?? 0) - Number(KIND[a.on]?.(p) ?? 0));
