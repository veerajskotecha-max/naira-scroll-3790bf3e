import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Cross } from "@/components/calm/bits";
import Page from "@/components/calm/Page";
import { Grid } from "@/components/calm/Story";
import { evenWas } from "@/components/calm/sums";
import { PLACES, type Cart, type Line, type Piece } from "@/components/calm/types";
import { useOver } from "@/components/calm/useOver";
import type { Pools } from "@/components/calm/Wear";
import { useBackToClose } from "@/hooks/useBackToClose";
import data from "./calm.json";
import wrote from "./reviews.json";

/*
  The trial: the real components on a made-up bag. Nothing here talks to the
  shop; the bag is forgotten when the page is closed.
*/
const all = evenWas(data as unknown as Piece[]);
const by = new Map(all.map((p) => [p.handle, p]));
const pick = (handles: string[] = []) => handles.map((h) => by.get(h)).filter((p): p is Piece => !!p);
const chain = { name: "Toggle Link Chain", photo: "p/chain-thumb.webp" };
const FIRST = "navy-baguette-bracelet";
/* The shop's own number and first line, as in its bag. */
const asksOf = (p: Piece) => ({ href: `https://wa.me/919561557935?text=${encodeURIComponent(`Hello Naira Flore, I have a question about the ${p.name}.`)}`, number: "+91 95615 57935" });

/* What was written about the same kind of piece comes first. */
const kind: Record<string, (p: Piece) => boolean> = {
  "Blush cluster ring": (p) => /ring/i.test(p.name) && p.place === "hand",
  "Pearl drop studs": (p) => p.place === "ear",
  "Solitaire pendant and studs": (p) => p.place === "neck",
  "Baguette bracelet and two pairs of hoops": (p) => p.place !== "neck" && !/ring$/i.test(p.name),
};
const saidOf = (p: Piece) => [...wrote].sort((a, b) => Number(kind[b.on]?.(p) ?? 0) - Number(kind[a.on]?.(p) ?? 0));
const othersOf = (p: Piece) => ({ slim: p.slim ? by.get(p.slim) : undefined, wide: p.wide ? by.get(p.wide) : undefined });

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
  const remove = useCallback((handle: string) => setLines((was) => was.filter((l) => l.piece.handle !== handle)), []);
  return useMemo(() => ({ lines, add, remove }), [lines, add, remove]);
};

/* A real address for every piece, so the phone's back button works in the trial too. */
const here = () => {
  const h = location.hash.replace(/^#/, "");
  return by.get(h)?.jewel ? h : FIRST;
};

/* The pieces that can be opened, in place of the shop's menu. */
const pages = all.filter((p) => p.jewel && (!p.family || p.handle === FIRST));
const List = ({ open, now, onPick, onClose }: { open: boolean; now: string; onPick: (p: Piece) => void; onClose: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const [there, setThere] = useState(false);
  useEffect(() => {
    if (open) return setThere(true);
    const t = window.setTimeout(() => setThere(false), 260);
    return () => clearTimeout(t);
  }, [open]);
  useOver(there && open, box, onClose);
  if (!there) return null;
  return (
    <div className="ca">
      <div ref={box} tabIndex={-1} className="ca-over" data-going={!open || undefined} role="dialog" aria-modal="true" aria-label="Pieces in this trial" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="ca-sheet ca-bag">
          <header>
            <h2 className="ca-h">In this trial</h2>
            <button type="button" className="ca-x" onClick={onClose} aria-label="Close">
              <Cross />
            </button>
          </header>
          <div className="ca-bag__scroll">
            <Grid pieces={pages} now={now} onOpen={onPick} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Trial = () => {
  const cart = useTrialCart();
  const [handle, setHandle] = useState(here);
  const [list, setList] = useState(false);
  const { requestClose: shutList, closeThen } = useBackToClose("caList", list, setList);
  const piece = by.get(handle)!;
  const page = piece.family ?? piece.handle;
  const family = useMemo(() => (piece.family ? all.filter((p) => p.family === piece.family) : [piece]), [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const pools = useMemo<Pools>(() => Object.fromEntries(PLACES.filter((p) => p !== piece.place).map((p) => [p, pick(piece.with?.[p])])), [piece]);
  /* For the bag: what goes with this piece, or else with the last one put in; places she has nothing for yet first. */
  const ideas = useMemo(() => {
    const last = cart.lines.some((l) => l.piece === piece) ? piece : [...cart.lines].reverse().find((l) => l.piece.with)?.piece ?? piece;
    const full = new Set(cart.lines.map((l) => l.piece.place));
    const of = PLACES.map((p) => pick(last.with?.[p]));
    const mixed = Array.from({ length: 8 }, (_, i) => of.map((l) => l[i])).flat().filter(Boolean);
    return [...new Set([...mixed.filter((p) => !full.has(p.place)), ...mixed, ...all.filter((p) => p.jewel)])];
  }, [cart.lines, piece]);
  const more = useMemo(() => {
    /* One for each place in turn, those she has nothing for on this page first. */
    const others = pages.filter((p) => (p.family ?? p.handle) !== page);
    const turns = [...PLACES.filter((p) => p !== piece.place), piece.place].map((at) => others.filter((p) => p.place === at));
    return Array.from({ length: 5 }, (_, i) => turns.map((l) => l[i])).flat().filter(Boolean).slice(0, 6);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const said = useMemo(() => saidOf(piece), [page]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Back returns to the very spot she left. */
  const spot = useRef(0);
  const seen = useRef(page);
  useEffect(() => {
    history.scrollRestoration = "manual";
    const on = (e: PopStateEvent) => {
      spot.current = (e.state as { y?: number } | null)?.y ?? 0;
      setHandle(here());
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
  const colour = useCallback((p: Piece) => {
    history.replaceState(history.state, "", `#${p.handle}`);
    setHandle(p.handle);
  }, []);
  const nowAt = useRef(piece);
  nowAt.current = piece;
  const open = useCallback(
    (p: Piece) => {
      if (!p.jewel) return;
      const at = nowAt.current;
      closeThen(() => {
        /* It is the page she is on, or another colour of it: then it only goes to its top. */
        if ((p.family ?? p.handle) === (at.family ?? at.handle)) {
          if (p !== at) colour(p);
          return window.scrollTo(0, 0);
        }
        history.replaceState({ ...(history.state ?? {}), y: window.scrollY }, "");
        history.pushState(null, "", `#${p.handle}`);
        spot.current = 0;
        setHandle(p.handle);
      });
    },
    [closeThen, colour],
  );

  return (
    <>
      <Page
        piece={piece}
        family={family}
        pools={pools}
        ideas={ideas}
        chain={chain}
        cart={cart}
        asks={asksOf(piece)}
        said={said}
        more={more}
        othersOf={othersOf}
        box="p/gift-box.webp"
        onColour={colour}
        onOpen={open}
        onMenu={() => setList(true)}
        checkoutNote="This is a trial, so nothing is ordered. In the shop, the payment page opens here."
      >
        <p className="ca-small trial-note">A private trial. Nothing here is live and nothing can be ordered.</p>
      </Page>
      <List open={list} now={page} onClose={shutList} onPick={open} />
    </>
  );
};

export default Trial;
