import { flushSync } from "react-dom";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Big, Cross, Cut, fetchInTurn, fieldOf } from "@/components/colour/bits";
import { carry } from "@/components/colour/carry";
import { calm } from "@/components/colour/film";
import { flood } from "@/components/colour/flood";
import { spare } from "@/components/colour/gem";
import Page, { type Pools } from "@/components/colour/Page";
import Story from "@/components/colour/Story";
import { PLACES, type Cart, type Line, type Piece } from "@/components/colour/types";
import { useOver } from "@/components/colour/useOver";
import { useBackToClose } from "@/hooks/useBackToClose";
import data from "./colour.json";
import said from "./reviews.json";

/*
  The trial: the real components on a made-up bag. Nothing here talks to the
  shop; the bag is forgotten when the page is closed.
*/
const all = data as unknown as Piece[];
const by = new Map(all.map((p) => [p.handle, p]));
const pick = (handles: string[] = []) => handles.map((h) => by.get(h)).filter((p): p is Piece => !!p);
const chain = { name: "Toggle Link Chain", link: "p/chain-link.webp", ring: "p/chain-ring.webp", velvet: "p/chain-velvet.webp" };
const FIRST = "navy-baguette-bracelet";
/* The shop's own number and first line, as in its bag. */
const asksOf = (p: Piece) => ({ href: `https://wa.me/919561557935?text=${encodeURIComponent(`Hello Naira Flore, I have a question about the ${p.name}.`)}`, number: "+91 95615 57935" });

/* A private page may show its photos but not read them, and the stone has to. There its photos come as a small script instead. */
const bag = window as typeof window & { photosOf?: Record<string, string> };
const loading = new Map<string, Promise<void>>();
spare.of = (src) => {
  const key = src.replace(/^p\/|(-(on|face|jewel))?\.webp$/g, "");
  if (!loading.has(key))
    loading.set(
      key,
      new Promise((done, fail) => {
        const s = document.createElement("script");
        s.src = `g/${key}.js`;
        s.onload = () => done();
        s.onerror = () => fail(new Error(key));
        document.head.append(s);
      }),
    );
  return loading.get(key)!.then(() => bag.photosOf![src]);
};
/* What was written about the same kind of piece comes first. */
const kind: Record<string, (p: Piece) => boolean> = {
  "Blush cluster ring": (p) => /ring/i.test(p.name) && p.place === "hand",
  "Pearl drop studs": (p) => p.place === "ear",
  "Solitaire pendant and studs": (p) => p.place === "neck",
  "Baguette bracelet and two pairs of hoops": (p) => p.place !== "neck" && !/ring$/i.test(p.name),
};
const saidOf = (p: Piece) => [...said].sort((a, b) => Number(kind[b.on]?.(p) ?? 0) - Number(kind[a.on]?.(p) ?? 0));

const othersOf = (p: Piece) => ({ slim: p.slim ? by.get(p.slim) : undefined, wide: p.wide ? by.get(p.wide) : undefined });

const useTrialCart = (): Cart => {
  const [lines, setLines] = useState<Line[]>([]);
  const add = useCallback(
    (pieces: Piece[], parts?: (number | undefined)[]) =>
      setLines((was) => {
        const next = [...was];
        pieces.forEach((piece, i) => !next.some((l) => l.piece.handle === piece.handle) && next.push({ piece, quantity: 1, part: parts?.[i] }));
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

/* The trial's own list of the pieces that can be opened, in place of the shop's menu. */
const pages = all.filter((p) => p.jewel && (!p.family || p.handle === FIRST));
const List = ({ now, onPick, onClose }: { now: string; onPick: (p: Piece, row: HTMLElement) => void; onClose: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  useOver(true, box, onClose);
  return (
    <div ref={box} tabIndex={-1} className="cl trial-list" role="dialog" aria-modal="true" aria-label="Pieces in this trial">
      <header className="cl-bag__head trial-list__head">
        <h2>In this trial</h2>
        <button type="button" className="cl-x" onClick={onClose} aria-label="Close">
          <Cross />
        </button>
      </header>
      <ul>
        {pages.map((p, i) => (
          <li key={p.handle} style={{ ...fieldOf(p), animationDelay: `${i * 34}ms` }}>
            <button type="button" aria-current={(p.family ?? p.handle) === now || undefined} onClick={(e) => onPick(p, e.currentTarget)}>
              <span>
                <Big as="b" className={(p.family ? 8 : p.word!.length) > 6 ? "trial-list__long" : ""}>{p.family ? "Baguette" : p.word!.replace("|", p.word!.startsWith("Two") ? "-" : "")}</Big>
                <small>{p.family ? "Bracelet, 7 colours" : p.name}</small>
              </span>
              <span className="trial-list__photo">
                <Cut piece={p} loading="lazy" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* Inside another page an iPhone draws only every second frame until the page has been touched. So the trial starts with a touch: the page's first lines put the stones on the screen (index.html), and the one she taps opens into the shop in its colour. */
const door = window as typeof window & { picked?: string; openTrial?: () => void };
const useCover = (to: (handle: string) => void) =>
  useLayoutEffect(() => {
    const cover = document.querySelector<HTMLElement>(".trial-cover");
    if (!cover) return;
    const page = document.querySelector<HTMLElement>("#root > .cl")!;
    page.style.clipPath = "inset(0 0 100% 0)";
    page.inert = true;
    let on = true;
    const show = () => {
      if (!on) return;
      const r = (cover.querySelector("[data-on] img") ?? cover).getBoundingClientRect();
      document.documentElement.classList.remove("trial-shut");
      page.style.clipPath = "";
      page.inert = false;
      if (calm()) return cover.remove();
      const rims = document.createElement("div");
      rims.className = "cl-over";
      document.body.append(rims);
      const end = () => {
        rims.remove();
        cover.remove();
      };
      flood(page, { x: r.x + r.width / 2, y: r.y + r.height / 2, w: innerWidth, h: innerHeight }, 1100, 70, rims).finished.then(end, end);
    };
    door.openTrial = () => {
      navigator.vibrate?.(10);
      flushSync(() => to(door.picked!));
      requestAnimationFrame(() => requestAnimationFrame(show));
    };
    /* She tapped before the page was there. */
    if (door.picked) requestAnimationFrame(() => door.openTrial?.());
    /* The other colours' pictures, so that whichever stone she takes is sharp at once. */
    void fetchInTurn(pages.filter((p) => p.family).flatMap((p) => all.filter((q) => q.family === p.family).map((q) => q.jewel!.src)), () => on && !door.picked);
    return () => {
      on = false;
      door.openTrial = undefined;
      page.style.clipPath = "";
      page.inert = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

const Trial = () => {
  const cart = useTrialCart();
  const [handle, setHandle] = useState(here);
  const [list, setList] = useState(false);
  const { requestClose: shutList, closeThen } = useBackToClose("clList", list, setList);
  useCover((h) => {
    if (h === handle) return;
    history.replaceState(history.state, "", `#${h}`);
    setHandle(h);
  });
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
    return Array.from({ length: 5 }, (_, i) => turns.map((l) => l[i])).flat().filter(Boolean).slice(0, 5);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const wrote = useMemo(() => saidOf(piece), [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const heldNow = useMemo(() => new Set(cart.lines.map((l) => l.piece.handle)), [cart.lines]);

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

  /* The colour of the next page floods the screen from the tile that was touched, its picture goes along, and the page is there when both have arrived. */
  const busy = useRef(false);
  const nowAt = useRef(piece);
  nowAt.current = piece;
  const open = useCallback(
    (p: Piece, from?: HTMLElement) => {
      if (!p.jewel || busy.current) return;
      /* It is the page she is on, or another colour of it: then it only goes to its top. */
      const at = nowAt.current;
      if ((p.family ?? p.handle) === (at.family ?? at.handle))
        return closeThen(() => {
          if (p !== at) {
            history.replaceState(history.state, "", `#${p.handle}`);
            setHandle(p.handle);
          }
          window.scrollTo(0, 0);
        });
      busy.current = true;
      carry(
        p.field,
        from,
        (there) =>
          closeThen(() => {
            history.replaceState({ ...(history.state ?? {}), y: window.scrollY }, "");
            history.pushState(null, "", `#${p.handle}`);
            spot.current = 0;
            setHandle(p.handle);
            there();
          }),
        () => (busy.current = false),
      );
    },
    [closeThen],
  );

  const story = useCallback(
    (openPhoto: (at: number, from: { x: number; y: number }) => void) => (
      <Story piece={piece} said={wrote} more={more} held={heldNow} asks={asksOf(piece)} {...othersOf(piece)} onOpen={open} onPhoto={openPhoto}>
        <p className="trial-note">A private trial. Nothing here is live and nothing can be ordered.</p>
      </Story>
    ),
    [piece, wrote, more, heldNow, open],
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
        othersOf={othersOf}
        onColour={(p) => {
          history.replaceState(history.state, "", `#${p.handle}`);
          setHandle(p.handle);
        }}
        onOpen={open}
        onMenu={() => setList(true)}
        checkoutNote="This is a trial, so nothing is ordered. In the shop, the payment page opens here."
      >
        {story}
      </Page>
      {list && (
        <List
          now={page}
          onClose={shutList}
          onPick={(p, row) => {
            if ((p.family ?? p.handle) !== page) return open(p, row);
            closeThen(() => window.scrollTo(0, 0));
          }}
        />
      )}
    </>
  );
};

export default Trial;
