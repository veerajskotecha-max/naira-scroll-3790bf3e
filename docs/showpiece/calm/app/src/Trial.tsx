import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { KINDS, plain, type Card, type Kind, type View } from "@/components/calm/All";
import Menu from "@/components/calm/Menu";
import Page from "@/components/calm/Page";
import Shop from "@/components/calm/Shop";
import { entryOf } from "@/components/calm/find";
import { HUES } from "@/components/calm/goes";
import type { Ways } from "@/components/calm/Head";
import { PLACES, type Cart, type Line, type Piece, type Place, type Reel } from "@/components/calm/types";
import type { Pools } from "@/components/calm/Wear";
import { useBackToClose } from "@/hooks/useBackToClose";
import also from "./also.json";
import data from "./calm.json";
import rest from "./more.json";
import films from "./reels.json";
import wrote from "./reviews.json";
import shop from "./shop.json";
import lays from "./lay.json";
import runs from "./runs.json";
import worn from "./worn.json";
import type { Lay, Option } from "@/components/calm/types";

/*
  The trial: the real components on a made-up bag. Nothing here talks to the
  shop; the bag is forgotten when the page is closed.
*/
const further = also as unknown as Record<string, Piece["photos"]>;
const first = new Map((data as unknown as Piece[]).map((p) => [p.handle, p]));
/* At which sides a piece runs out of its photograph. */
const out = runs as unknown as Record<string, "l" | "r" | "lr" | undefined>;
/* How everything lies on her: a piece, one of its colours, the earrings of a set. */
const lay = lays as unknown as Record<string, Lay>;
const model = { photo: lay["/her"], hand: lay["/hand"] };
/* What a piece with a page of its own from before does not have yet (its place in the shop, what there is to choose) is added to it. */
const all = (rest as unknown as Piece[]).map((p) => {
    const was = first.get(p.handle);
    if (!was) return p;
    return was.jewel ? { ...was, ...p, her: { ...was.her, ...p.her } } : { ...p, whole: was.whole, her: { ...was.her, near: p.her.near, tall: p.her.tall, in: p.her.in, fx: p.her.fx, fy: p.her.fy }, with: p.with ?? was.with };
  })
  .map((p) => ({ ...p, her: { ...p.her, lay: lay[p.handle], ear: lay[`${p.handle}/ear`] } }))
  /* The same photographs of her with its other colours. */
  .map((p) => {
    const of = (worn as unknown as Record<string, Record<string, Partial<Option>>>)[p.handle];
    const inIt = (o: Option): Option => {
      const as = { ...o, ...of[o.say] };
      return as.her ? { ...as, her: { ...as.her, lay: lay[`${p.handle}~${o.say}`] } } : as;
    };
    return of && p.choice ? { ...p, choice: p.choice.map((c) => ({ ...c, of: c.of.map((o) => (of[o.say] && c.name !== "Size" ? inIt(o) : o)) })) } : p;
  })
  /* The further photographs of a piece come after the first ones, and last how it arrives. */
  .map((p) => ({ ...p, photos: [...(p.photos ?? []), ...(further[p.handle] ?? []), ...further[""]!].map((f) => (out[f.src] ? { ...f, run: out[f.src] } : f)) }));
/* What is silver itself and goes with a piece she has chosen in silver. */
const SILVER: Partial<Record<Place, string[]>> = { ear: ["silver-drop-earrings", "riviere-huggies-silver", "tri-row-baguette-hoops"], neck: ["serpentine-whisper-chain-silver"], hand: ["crystal-baguette-bracelet-silver", "prism-riviere-bracelet", "silver-dome-ring"] };
const by = new Map(all.map((p) => [p.handle, p]));
const pick = (handles: string[] = []) => handles.map((h) => by.get(h)).filter((p): p is Piece => !!p);
/* The films; on a piece's own page the ones it is in come first, then those with a piece worn in the same place. */
/* On the link the films travel inside scripts: one version there holds only so many files, and pictures have the first claim. */
const brought = new Map<string, Promise<string>>();
const bring = (file: string) => {
  const had = brought.get(file);
  if (had) return had;
  const it = new Promise<string>((done, fail) => {
    const el = document.createElement("script");
    el.src = file;
    el.onerror = () => (brought.delete(file), el.remove(), fail(new Error(file)));
    el.onload = () => {
      const w = window as unknown as { __film?: string };
      const raw = atob(w.__film ?? "");
      delete w.__film;
      el.remove();
      done(URL.createObjectURL(new Blob([Uint8Array.from(raw, (c) => c.charCodeAt(0))], { type: "video/mp4" })));
    };
    document.head.append(el);
  });
  brought.set(file, it);
  return it;
};
const reels: Reel[] = films.map((f) => ({ ...f, bring: f.film.endsWith(".js") ? () => bring(f.film) : undefined, of: pick(f.of) }));
const reelsOf = (p: Piece) => {
  const near = (r: Reel) => (r.of.includes(p) ? 2 : r.of.some((q) => q.place === p.place) ? 1 : 0);
  return [...reels].sort((a, b) => near(b) - near(a));
};
const PRESS = { src: "p/press.webp", ar: 0.32 };
const chain = { name: "Toggle Link Chain", photo: "p/chain-thumb.webp" };
const cards: Card[] = shop.cards.map((c) => ({ ...c, of: c.of.map((h) => by.get(h)!) }));
/* Best sellers first, for a bag that has nothing in it to go by. */
const best = cards.map((c) => c.of[0]).filter((p) => !p.out && !p.pre && !p.choice);
/* Every piece with the words it can be found by: its kind, its colours, what a shopper calls it. */
const label = new Map([...shop.words.map((w) => [w.key, w.label]), ...shop.marks.map((m) => [m.key, m.say])] as [string, string][]);
const list = cards.flatMap((c) => c.of.map((p, i) => entryOf(p, [c.kind, p.colour ?? "", p.made ?? "", ...c.each[i].map((t) => label.get(t) ?? ""), ...c.words.filter((w) => !/^p\d/.test(w)).map((w) => label.get(w) ?? ""), ...(p.choice ?? []).flatMap((x) => (x.name === "Size" ? [] : x.of.map((o) => o.say)))])));
/* One piece for each kind in the menu. */
const faces = pick(["cushion-halo-ring", "woven-gold-hoops", "bold-nocturne-chain", "prism-riviere-bracelet", "baguette-eternity-band"]).map((p) => p.tile?.piece);
/* What is looked for most readily, and where in the shop it stands. */
type Tip = [string, Kind, string[], string[]?];
/* In the menu, under each kind: the words are short there. */
const SUBS: Record<Kind, Tip[]> = {
  All: [["Hearts", "All", ["Hearts"]], ["Pearls", "All", [], ["pearl"]], ["Under ₹1,000", "All", ["p1"]]],
  Earrings: [["Hoops", "Earrings", ["Hoops"]], ["Studs", "Earrings", ["Studs"]], ["Drops", "Earrings", ["Drops"]]],
  Necklaces: [["Pendants", "Necklaces", ["Pendants"]], ["Chains", "Necklaces", ["Chains"]], ["Sets", "Necklaces", ["Sets"]]],
  Bracelets: [["Tennis", "Bracelets", ["Tennis"]], ["Bangles & cuffs", "Bracelets", ["Bangles"]]],
  Rings: [["Adjustable", "Rings", ["Adjustable"]], ["Bands", "Rings", ["Bands"]]],
};
const TIPS: Tip[] = [["Hoops & huggies", "Earrings", ["Hoops"]], ["Studs", "Earrings", ["Studs"]], ["Pendants", "Necklaces", ["Pendants"]], ["Chains", "Necklaces", ["Chains"]], ["Tennis bracelets", "Bracelets", ["Tennis"]], ["Bangles & cuffs", "Bracelets", ["Bangles"]], ["Adjustable rings", "Rings", ["Adjustable"]], ["Hearts", "All", ["Hearts"]], ["Pearls", "All", [], ["pearl"]], ["Under ₹1,000", "All", ["p1"]]];
const kindOf = new Map(cards.flatMap((c) => c.of.map((p) => [p.handle, c.kind as Kind] as const)));
const wide = pick(["clover-garland-necklace", "emerald-carre-bracelet", "pearl-legacy-necklace", "prism-riviere-bracelet", "baguette-tennis-necklace", "baguette-eternity-band", "kiss-knot-bangle", "emerald-halo-c-hoops", "duo-link-necklace", "cushion-halo-ring", "rouge-riviere-bracelet", "pear-fringe-wave-necklace"]);
const HOME = "https://www.nairaflore.com"; // where the shop's own pages are
/* The shop's own number and first line, as in its bag. */
const asksOf = (p: Piece) => ({ href: `https://wa.me/919561557935?text=${encodeURIComponent(`Hello Naira Flore, I have a question about the ${p.name}.`)}`, number: "+91 95615 57935", home: HOME });

const ASKS = { href: `https://wa.me/919561557935?text=${encodeURIComponent("Hello Naira Flore, I have a question.")}`, number: "+91 95615 57935", home: HOME };

/* What was written about the same kind of piece comes first. */
const kind: Record<string, (p: Piece) => boolean> = {
  "Blush cluster ring": (p) => /ring/i.test(p.name) && p.place === "hand",
  "Pearl drop studs": (p) => p.place === "ear",
  "Solitaire pendant and studs": (p) => p.place === "neck",
  "Baguette bracelet and two pairs of hoops": (p) => p.place !== "neck" && !/ring$/i.test(p.name),
};
const saidOf = (p: Piece) => [...wrote].sort((a, b) => Number(kind[b.on]?.(p) ?? 0) - Number(kind[a.on]?.(p) ?? 0));
/* For a wrist it does not fit: the one like it in the same colour and the next size, the stones that adjust, and the flexible bangle, which takes any wrist its hand goes through. */
const topOf = (p: Piece) => Number(/[–-]([\d.]+)\s?cm/.exec(p.fits ?? "")?.[1] ?? 0);
const othersOf = (p: Piece) => {
  if (!p.check) return { slim: [], wide: [] };
  const whole = by.get(p.of ?? p.handle)!;
  const tone = whole.choice?.flatMap((c) => c.of).find((o) => p.chosen?.startsWith(o.say))?.tone ?? Object.keys(HUES).find((t) => HUES[t].test(p.handle));
  const cut = /baguette|carre|riviere|filament|ovale/;
  const shape = cut.exec(p.handle)?.[0];
  const stones = !!shape || /lumiere/.test(p.handle);
  const like = (larger: boolean) =>
    all
      .filter((q) => stones && tone && q.check && q !== whole && !q.out && !q.pre && !q.choice && HUES[tone]?.test(q.handle) && (larger ? topOf(q) > topOf(p) : topOf(q) < topOf(p)))
      .sort((a, b) => Number(b.handle.includes(shape ?? "-")) - Number(a.handle.includes(shape ?? "-")) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
      .slice(0, 1);
  const adjusts = pick([!stones ? "clover-garland-bracelet" : /silver$/.test(p.handle) ? "confetti-carre-bracelet-silver" : "confetti-carre-bracelet"]);
  return { slim: [...like(false), ...(stones ? adjusts : [])], wide: [...like(true), ...adjusts, ...pick(["kiss-knot-bangle"])] };
};

/* What the list she comes from is called: its kind, and what it was narrowed down to. */
const listOf = (kind: Kind, view: View) => {
  const words = shop.words.filter((w) => view.words.includes(w.key));
  const styles = words.filter((w) => w.group === "style");
  const rest = [...shop.marks.filter((m) => view.tones.includes(m.key)).map((m) => m.say), ...words.filter((w) => w.group !== "style").map((w) => w.label)];
  const name = kind === "All" ? "Shop all" : styles.length === 1 ? styles[0].label : kind;
  return rest.length === 1 ? `${name}, ${rest[0].toLowerCase()}` : rest.length ? `${name}, filtered` : name;
};

const useTrialCart = (): Cart => {
  const [lines, setLines] = useState<Line[]>([]);
  const add = useCallback(
    (pieces: Piece[]) =>
      setLines((was) => {
        const next = [...was];
        pieces.forEach((piece) => !next.some((l) => l.piece.handle === piece.handle) && next.push({ piece, quantity: 1 }));
        return next;
      }),
    [],
  );
  const set = useCallback((handle: string, quantity: number) => setLines((was) => was.map((l) => (l.piece.handle === handle ? { ...l, quantity } : l))), []);
  const remove = useCallback((handle: string) => setLines((was) => was.filter((l) => l.piece.handle !== handle)), []);
  return useMemo(() => ({ lines, add, set, remove }), [lines, add, set, remove]);
};

/* A real address for every piece and every kind, so the phone's back button works in the trial too. */
/* `from`: the pieces she came from; `asked`: what she had typed to find it. */
type Spot = { handle?: string; kind: Kind; from?: Kind; asked?: string };
const here = (): Spot => {
  const h = decodeURIComponent(location.hash.replace(/^#/, ""));
  const { from, asked } = (history.state ?? {}) as Partial<Spot>;
  return by.has(h) ? { handle: h, kind: "All", from, asked } : { kind: KINDS.find((k) => k.toLowerCase() === h) ?? "All" };
};

const Trial = () => {
  const cart = useTrialCart();
  const [at, setAt] = useState(here);
  const [menu, setMenu] = useState(false);
  const [seek, setSeek] = useState(false); // the menu was opened to look for something
  const [again, setAgain] = useState<string>(); // what she had looked for, when she comes back to it
  const back = useRef<string>();
  const [view, setView] = useState<View>(plain);
  const { requestClose: shutMenu, closeThen } = useBackToClose("caList", menu, setMenu);
  const piece = at.handle ? by.get(at.handle)! : null;
  const page = piece ? piece.family ?? piece.handle : at.kind;
  const family = useMemo(() => (piece?.family ? all.filter((p) => p.family === piece.family) : piece ? [piece] : []), [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const pools = useMemo<Pools>(() => Object.fromEntries(PLACES.filter((p) => p !== piece?.place).map((p) => [p, pick([...new Set([...(piece?.with?.[p] ?? []), ...(piece?.choice?.some((c) => c.of.some((o) => o.say === "Silver")) ? SILVER[p] ?? [] : [])])])])), [piece]);
  /* For the bag: what goes with this piece, or else with the last one put in; places she has nothing for yet first. */
  const ideas = useMemo(() => {
    const last = (piece && cart.lines.some((l) => (l.piece.of ?? l.piece.handle) === piece.handle) ? piece : [...cart.lines].reverse().find((l) => l.piece.with)?.piece) ?? piece;
    const full = new Set(cart.lines.map((l) => l.piece.place));
    const of = PLACES.map((p) => pick(last?.with?.[p]));
    const mixed = Array.from({ length: 8 }, (_, i) => of.map((l) => l[i])).flat().filter(Boolean);
    return [...new Set([...mixed.filter((p) => !full.has(p.place)), ...mixed, ...best])].filter((p) => !p.out && !p.pre && !p.choice);
  }, [cart.lines, piece]);
  const more = useMemo(() => {
    const like = pick(piece?.like).filter((p) => (p.family ?? p.handle) !== page && !p.out);
    return [...new Set([...like, ...best.filter((p) => p.place === piece?.place && (p.family ?? p.handle) !== page)])].slice(0, 8);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const said = useMemo(() => (piece ? saidOf(piece) : []), [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const mine = useMemo(() => (piece ? reelsOf(piece) : reels), [page]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Back returns to the very spot she left. */
  const spot = useRef(0);
  const seen = useRef(page);
  useEffect(() => {
    history.scrollRestoration = "manual";
    const on = (e: PopStateEvent) => {
      spot.current = (e.state as { y?: number } | null)?.y ?? 0;
      setAt(here());
      /* Back to what she had looked for, as she left it. */
      if (!back.current) return;
      setAgain(back.current);
      back.current = undefined;
      setSeek(false);
      setMenu(true);
    };
    addEventListener("popstate", on);
    return () => removeEventListener("popstate", on);
  }, []);
  useLayoutEffect(() => {
    if (seen.current === page) return;
    seen.current = page;
    window.scrollTo(0, spot.current);
    spot.current = 0;
  }, [page]);
  const nowAt = useRef(at);
  nowAt.current = at;
  const go = useCallback((to: string, asked?: string) => {
    history.replaceState({ ...(history.state ?? {}), y: window.scrollY }, "");
    history.pushState({ from: nowAt.current.handle ? undefined : nowAt.current.kind, asked }, "", `#${to}`);
    spot.current = 0;
    setAt(here());
  }, []);
  const colour = useCallback((p: Piece) => {
    history.replaceState(history.state, "", `#${p.handle}`);
    setAt(here());
  }, []);
  const open = useCallback(
    (p: Piece, asked?: string) => {
      const to = by.get(p.of ?? p.handle)!;
      closeThen(() => {
        /* It is the page she is on, or another colour of it: then it only goes to its top. */
        const was = nowAt.current.handle ? by.get(nowAt.current.handle)! : null;
        if (was && (to.family ?? to.handle) === (was.family ?? was.handle)) {
          if (to !== was) colour(to);
          return window.scrollTo(0, 0);
        }
        go(to.handle, asked);
      });
    },
    [closeThen, colour, go],
  );
  const kind = useCallback(
    (k: Kind) => {
      const was = nowAt.current;
      if (!was.handle && was.kind === k) return window.scrollTo(0, 0);
      setView((v) => ({ ...plain, on: v.on, sort: v.sort, stock: v.stock }));
      if (was.handle) return go(k.toLowerCase());
      /* Back leads from every kind to the whole shop, and not through all the kinds she has looked at. */
      const from = (history.state as { all?: boolean } | null)?.all;
      if (was.kind === "All") {
        history.replaceState({ ...(history.state ?? {}), y: window.scrollY }, "");
        history.pushState({ all: true }, "", `#${k.toLowerCase()}`);
      } else if (k === "All" && from) return history.back();
      else history.replaceState({ all: from }, "", `#${k.toLowerCase()}`);
      spot.current = 0;
      setAt(here());
    },
    [go],
  );
  const own = piece ? kindOf.get(piece.handle) ?? "All" : at.kind;
  const ways = useMemo<Ways>(() => ({ of: KINDS, now: own, onPick: (k) => kind(k as Kind) }), [kind, own]);
  /* Up to the pieces of its kind; or back to the very spot in the shop, or to the search, that she came from. */
  const up = useCallback(() => {
    const { from, asked } = nowAt.current;
    back.current = asked;
    if (asked || from === own || from === "All") history.back();
    else kind(own);
  }, [kind, own]);
  const trailed = at.asked ? `Results for “${at.asked}”` : at.from === own || at.from === "All" ? listOf(at.from, view) : undefined;
  const [tips, subs] = useMemo(() => {
    const way = ([say, k, words, tones = []]: Tip) => ({
      say,
      go: () =>
        closeThen(() => {
          kind(k);
          setView((v) => ({ ...plain, on: v.on, words, tones }));
        }),
    });
    return [TIPS.map(way), Object.fromEntries(KINDS.map((k) => [k, SUBS[k].map(way)]))];
  }, [closeThen, kind]);
  /* What she has looked at, for as long as the page is open. */
  const [visited, setVisited] = useState<Piece[]>([]);
  useEffect(() => {
    if (piece) setVisited((was) => [piece, ...was.filter((p) => (p.family ?? p.handle) !== page)].slice(0, 7));
  }, [piece, page]);
  const ask = (to: boolean) => () => (setAgain(undefined), setSeek(to), setMenu(true));
  const note = "This is a trial, so nothing is ordered. In the shop, the payment page opens here.";
  const foot = <p className="ca-small trial-note">A trial. Nothing here is live and nothing can be ordered.</p>;

  return (
    <>
      {piece ? (
        <Page key={page} piece={piece} family={family} model={model} pools={pools} ideas={ideas} chain={chain} cart={cart} asks={asksOf(piece)} said={said} reels={mine} press={PRESS} more={more} othersOf={othersOf} ways={ways} up={up} trailed={trailed} onColour={colour} onOpen={open} onMenu={ask(false)} onFind={ask(true)} onHome={() => kind("All")} checkoutNote={note}>
          {foot}
        </Page>
      ) : (
        <Shop cards={cards} words={shop.words} marks={shop.marks} wide={wide} kind={at.kind} view={view} cart={cart} ideas={ideas} chain={chain} asks={ASKS} othersOf={othersOf} onKind={kind} onView={setView} onOpen={open} onMenu={ask(false)} onFind={ask(true)} checkoutNote={note}>
          {foot}
        </Shop>
      )}
      <div className="ca">
        <Menu open={menu} seek={seek} again={again} of={KINDS} faces={faces} list={list} tips={tips} subs={subs} seen={visited.filter((p) => p !== piece).slice(0, 6)} onOpen={open} now={own} asks={piece ? asksOf(piece) : ASKS} onClose={shutMenu} onPick={(k) => closeThen(() => kind(k as Kind))} />
      </div>
    </>
  );
};

export default Trial;
