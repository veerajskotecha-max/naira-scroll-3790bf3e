import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { WHATSAPP_NUMBER } from "@/data/jewellery";
import { preloadRouteFor } from "@/pageCode";
import { pageOf, partOf, want, wantedOf } from "../bits";
import { saving } from "../film";
import { HUES } from "../goes";
import type { Asks, Piece } from "../types";
import { lightOf, type Book } from "./catalogue";
import { bring } from "./files";

/** Where she comes from: the list, and what it is called; or what she had typed to find a piece. `all`: Back leads to the whole shop. */
export type Spot = { from?: string; said?: string; asked?: string; all?: boolean };

/** The colour or metal a piece is shown in: the one it was chosen in, or the one she has looked at it in last. */
export const lookOf = (piece: Piece) => (piece.of ? piece.chosen?.split(", ").find((s) => !/^US /.test(s)) : piece.choice ? wantedOf(piece) : undefined);
export const wayTo = (piece: Piece) => pageOf(piece, lookOf(piece));
export const toTop = () => window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
/** The piece itself, and not one of its colours. */
export const plainOf = (piece: Piece) => piece.of ?? piece.handle;

/* The code of the page of any piece, and of the shop: fetched once, a moment after the page she is on stands. */
const code = (path: string) => preloadRouteFor(path).catch(() => undefined);
/** What a page is made from, and the first photograph on it. */
export const fetchPage = async (handle: string) => {
  const [file] = await Promise.all([bring(handle), code("/jewellery/piece")]);
  const first = file?.pieces[handle]?.jewel?.src;
  if (first && !saving()) new Image().src = partOf(first).file!;
};

const pieceIn = (el: Element | null) => /^\/(?:jewellery|products?)\/([^/]+)$/.exec(el?.closest<HTMLAnchorElement>("a[href]")?.pathname ?? "")?.[1];
/** The page of a piece is fetched as soon as a finger, or the mouse, is on the way to it. */
export const useAhead = (on = true) =>
  useEffect(() => {
    if (!on) return;
    const go = (e: PointerEvent) => {
      if (e.type === "pointerover" && e.pointerType !== "mouse") return;
      const handle = pieceIn(e.target as Element | null);
      if (handle && lightOf(handle)) void fetchPage(handle);
    };
    const how = { passive: true, capture: true } as const;
    document.addEventListener("pointerdown", go, how);
    document.addEventListener("pointerover", go, how);
    const t = window.setTimeout(() => void Promise.all([code("/jewellery/piece"), code("/jewellery")]), 1500);
    return () => {
      clearTimeout(t);
      document.removeEventListener("pointerdown", go, how);
      document.removeEventListener("pointerover", go, how);
    };
  }, [on]);

const SOON = 600; // so long a page is waited for before she is taken to it
let last = 0;
const entry = () => (window.history.state as { key?: string } | null)?.key;
/** To the page of a piece. What it is made from is on its way since her finger touched it. */
export const useGo = () => {
  const navigate = useNavigate();
  return useCallback(
    (piece: Piece, state?: Spot) => {
      const say = lookOf(piece);
      const handle = plainOf(piece);
      if (say && lightOf(handle)?.choice) want({ handle }, say);
      /* She is on that page. */
      if (new URL(wayTo(piece), window.location.href).pathname === window.location.pathname) return toTop();
      /* Tapped twice, or gone somewhere else meanwhile: only the last one counts. */
      const turn = (last += 1);
      const at = entry();
      void Promise.race([fetchPage(handle), new Promise((done) => window.setTimeout(done, SOON))]).then(() => turn === last && entry() === at && navigate(wayTo(piece), { state }));
    },
    [navigate],
  );
};

/** Whom she can ask, and about what; `go`: to the shop's own pages. */
export const asksOf = (go: (to: string) => void, about?: string): Asks => ({
  href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(about ? `Hello Naira Flore, I have a question about ${about}.` : "Hello Naira Flore, I have a question.")}`,
  number: "+91 95615 57935",
  go,
});

/* For a wrist it does not fit: the one like it in the same colour and the next size, the stones that adjust, and the flexible bangle, which takes any wrist its hand goes through. */
const topOf = (p: Piece) => Number(/[–-]([\d.]+)\s?cm/.exec(p.fits ?? "")?.[1] ?? 0);
export const othersOf = (book: Book) => (p: Piece) => {
  if (!p.check) return { slim: [], wide: [] };
  const pick = (handles: string[]) => handles.map(book.find).filter((q): q is Piece => !!q && !q.out);
  const whole = book.find(plainOf(p));
  const tone = whole?.choice?.flatMap((c) => c.of).find((o) => p.chosen?.startsWith(o.say))?.tone ?? Object.keys(HUES).find((t) => HUES[t].test(p.handle));
  const shape = /baguette|carre|riviere|filament|ovale/.exec(p.handle)?.[0];
  const stones = !!shape || /lumiere/.test(p.handle);
  const like = (larger: boolean) =>
    book.all
      .filter((q) => stones && tone && q.check && q !== whole && !q.out && !q.pre && !q.choice && HUES[tone]?.test(q.handle) && (larger ? topOf(q) > topOf(p) : topOf(q) < topOf(p)))
      .sort((a, b) => Number(b.handle.includes(shape ?? "-")) - Number(a.handle.includes(shape ?? "-")) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
      .slice(0, 1);
  const adjusts = pick([!stones ? "clover-garland-bracelet" : /silver$/.test(p.handle) ? "confetti-carre-bracelet-silver" : "confetti-carre-bracelet"]);
  return { slim: [...like(false), ...(stones ? adjusts : [])], wide: [...like(true), ...adjusts, ...pick(["kiss-knot-bangle"])] };
};
