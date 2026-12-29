import { useEffect, useMemo, useState } from "react";
import raw from "@/data/calm/told.json?raw";
import { fetchReels, useReels, type Reel as Live } from "@/hooks/useReels";
import { reelCover } from "@/lib/reelCovers";
import { captured } from "@/lib/newLook";
import type { Piece, Reel, Words } from "../types";
import type { Book } from "./catalogue";

/*
  What customers wrote (word for word from data/reviewWall, which films.test.ts
  watches over), and the shop's own films with the pieces that are in them. The
  stills were prepared; which films there are, in which order, and the films
  themselves are the shop's list (hooks/useReels).
*/
type Told = { reviews: Words[]; reels: { place: number; cover: string; of: string[] }[] };
const told = JSON.parse(raw) as Told;

/* What was written about the same kind of piece comes first. */
const KIND: Record<string, (p: Piece) => boolean> = {
  "Blush cluster ring": (p) => p.place === "ring",
  "Pearl drop studs": (p) => p.place === "ear",
  "Solitaire pendant and studs": (p) => p.place === "neck",
  "Baguette bracelet and two pairs of hoops": (p) => p.place === "ear" || p.place === "hand",
};
export const saidOf = (p: Piece): Words[] => [...told.reviews].sort((a, b) => Number(KIND[b.on]?.(p) ?? 0) - Number(KIND[a.on]?.(p) ?? 0));

const shared = (live: Live, of: string[]) => live.products.filter((p) => of.includes(p.handle)).length;
/** Which of the shop's films a still is from: the one with the most of its pieces. */
const filmOf = (live: Live[], still: Told["reels"][number]) => live.filter((l) => shared(l, still.of)).sort((a, b) => shared(b, still.of) - shared(a, still.of))[0];
/** The address a film is played from is good for some hours; if there is none, it is asked for again when she wants to see it. */
const address = (of: (live: Live[]) => Live | undefined, known?: string) => async () => {
  const url = known || of(await fetchReels())?.videoUrl;
  if (!url) throw new Error("this film cannot be had");
  return url;
};

const pick = (book: Book, handles: string[]) => handles.map(book.find).filter((p): p is Piece => !!p);
const listOf = (book: Book, live?: Live[]): Reel[] => {
  if (!live?.length) return told.reels.map((r) => ({ film: r.cover, cover: r.cover, bring: address((all) => filmOf(all, r)), of: pick(book, r.of) }));
  const stills = new Map(told.reels.map((r) => [filmOf(live, r)?.id, r] as const));
  return live.flatMap((l): Reel[] => {
    const still = stills.get(l.id);
    const cover = still?.cover ?? reelCover(l.video_path) ?? l.posterUrl;
    const of = pick(book, l.products.map((p) => p.handle));
    return cover && of.length ? [{ film: still?.cover ?? l.id, cover, bring: address((all) => all.find((x) => x.id === l.id), l.videoUrl), of }] : [];
  });
};

const REST = 1200; // the first screen has come to rest by then
/** The films, on a piece's page: those it is in come first, then those with a piece worn in the same place. */
export const useFilms = (book: Book, piece: Piece): Reel[] => {
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    if (captured()) return;
    const t = window.setTimeout(() => setAsked(true), REST);
    return () => clearTimeout(t);
  }, []);
  const { data } = useReels(asked);
  const live = captured() ? undefined : data;
  return useMemo(() => {
    const near = (r: Reel) => (r.of.some((q) => q.handle === piece.handle) ? 2 : r.of.some((q) => q.place === piece.place) ? 1 : 0);
    return listOf(book, live).sort((a, b) => near(b) - near(a));
  }, [book, live, piece.handle, piece.place]);
};
