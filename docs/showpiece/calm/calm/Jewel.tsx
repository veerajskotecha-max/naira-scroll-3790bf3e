import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Touch } from "react";
import { fetchInTurn } from "./bits";
import { beyond, calm, clamp, inOut, mix, stonesOf, stretch } from "./film";
import type { Piece, Shape } from "./types";

export type JewelHandle = {
  /** The stones turn to this colour, one after the other. */
  show: (piece: Piece) => void;
};
/** The stones between `from` and `till` have the colour of `to`. It began at the gap `start`; the thumb came down on the stone `first` and is on the stone `at`. `seen`: from which gap to which there is any stone on the screen. `way`: where it goes once she has let go, or that nobody has touched it yet. `now`: what is drawn. */
type Turn = { to: Piece; gaps: Shape[]; start: number; first: number; at: number; from: number; till: number; seen: [number, number]; way?: "on" | "back" | "shown"; since?: number; now?: string };

/** Where the close-up stands on the first screen. */
export const standOf = (piece: Piece) => {
  const { w, k, ax, x, mid } = piece.jewel!.stand;
  return { "--least": w[0], "--most": w[1], "--k": k, "--ax": ax, "--x": x, "--mid": mid } as CSSProperties;
};

const NONE = "polygon(0 0,0 0,0 0)";
const UNDER = 0.8; // so many dots one colour goes on beneath the next, or a hairline shows between them
const BAND = 1.25; // when the page shows what a thumb can do: so many stones to both sides
const PASS = 1900; // and how long that takes
let taught = false;

/*
  The close-up on white, from edge to edge. Drawn along it, a thumb turns its
  stones to the next colour one by one; drawn back, they turn back; let go, the
  rest of them follow. A tap opens the photographs.
*/
const Jewel = forwardRef<JewelHandle, {
  piece: Piece;
  /** The piece and its other colours. */
  family: Piece[];
  /** This is the colour she settled on. */
  onColour: (piece: Piece) => void;
  onTap: () => void;
  /** The photo is there. */
  onIn: () => void;
}>(({ piece, family, onColour, onTap, onIn }, ref) => {
  const box = useRef<HTMLDivElement>(null);
  const coats = useRef(new Map<string, HTMLImageElement>());
  const drawn = useRef(new Set<string>());
  /* The colour that is there, and the one that comes over it. */
  const [worn, setWorn] = useState<Piece[]>([piece]);
  const shown = useRef(piece);
  const turn = useRef<Turn | null>(null);
  const loop = useRef({ raf: 0, last: 0 });
  const drag = useRef<{ id: number; x: number; y: number; on: boolean; by: number; speed: number; last: { x: number; t: number } } | null>(null);
  const swiped = useRef(false);
  const [there, setThere] = useState(false);
  const [used, setUsed] = useState(taught);
  const tell = useRef({ onColour, onIn });
  tell.current = { onColour, onIn };

  const photo = (p: Piece) => coats.current.get(p.handle);
  /* A stone has the one colour or the other, never both. */
  const reveal = (t: Turn) => {
    const [under, over] = [photo(shown.current), photo(t.to)];
    const [from, till] = [Math.round(t.from), Math.round(t.till)];
    if (!under || !over || t.now === `${from} ${till}`) return;
    t.now = `${from} ${till}`;
    over.style.clipPath = stretch(t.gaps, from, till);
    under.style.clipPath = beyond(t.gaps, from, till, Math.max(UNDER, 1.7 / devicePixelRatio) / under.clientWidth);
  };
  /* All of it has turned: the first colour goes. Or none of it has, and the second does. */
  const settle = (on: boolean) => {
    const { to } = turn.current!;
    turn.current = null;
    if (on) shown.current = to;
    const left = photo(shown.current);
    if (left) left.style.clipPath = "";
    setWorn([shown.current]);
  };
  const frame = (now: number) => {
    const l = loop.current;
    l.raf = 0;
    const t = turn.current;
    if (!t) return;
    const dt = clamp(now - l.last, 0, 40);
    l.last = now;
    /* The other colour's photo is still on its way: its load wakes this again. */
    if (!drawn.current.has(t.to.handle)) return;
    if (t.way === "shown") {
      t.since ??= now;
      const k = (now - t.since) / PASS;
      if (k >= 1) return settle(false);
      const at = mix(t.seen[0] - BAND, t.seen[1] + BAND, inOut(k));
      [t.from, t.till] = [clamp(at - BAND, ...t.seen), clamp(at + BAND, ...t.seen)];
      reveal(t);
      return wake();
    }
    const [a, b] = t.way === "on" ? t.seen : t.way ? [t.start, t.start] : [Math.min(t.first, t.at), Math.max(t.first, t.at) + 1];
    const step = (dt / 88) * Math.max(1, Math.abs(a - t.from), Math.abs(b - t.till));
    t.from += clamp(a - t.from, -step, step);
    t.till += clamp(b - t.till, -step, step);
    reveal(t);
    if (t.from !== a || t.till !== b) return wake();
    if (t.way) {
      const { to, way } = t;
      settle(way === "on");
      if (way === "on") tell.current.onColour(to);
    }
  };
  const run = useRef(frame);
  run.current = frame;
  const wake = () => {
    const l = loop.current;
    if (l.raf) return;
    if (!turn.current || performance.now() - l.last > 80) l.last = performance.now();
    l.raf = requestAnimationFrame((now) => run.current(now));
  };
  useEffect(() => () => cancelAnimationFrame(loop.current.raf), []);

  const begin = (is: Pick<Turn, "to" | "start" | "first" | "at" | "seen" | "way">) => {
    turn.current = { ...is, gaps: is.to.jewel!.gaps!, from: is.start, till: is.start };
    setWorn([shown.current, is.to]);
    wake();
  };
  /* Where the stones are on the screen: the middle of each. */
  const mids = () => {
    const r = photo(shown.current)!.getBoundingClientRect();
    return stonesOf(shown.current.jewel!.gaps!).map(([x0, y0, x1, y1]) => ({ x: r.x + ((x0 + x1) / 2) * r.width, y: r.y + ((y0 + y1) / 2) * r.height, half: ((x1 - x0) / 2) * r.width }));
  };
  const inSight = (): [number, number] => {
    const { left, right } = box.current!.getBoundingClientRect();
    const seen = mids().flatMap(({ x, half }, i) => (x + half > left + 6 && x - half < right - 6 ? [i] : []));
    return [seen[0], seen[seen.length - 1] + 1];
  };
  /* The stone nearest to the thumb. Along the piece it counts more than across it. */
  const nearest = (x: number, y: number, [from, till]: [number, number]) => {
    let [best, least] = [from, Infinity];
    mids().forEach((m, i) => {
      const far = Math.hypot(m.x - x, (m.y - y) * 0.5);
      if (i >= from && i < till && far < least) [best, least] = [i, far];
    });
    return best;
  };
  const beside = (by: number) => family[(family.indexOf(shown.current) + by + family.length) % family.length];
  /* Whatever is under way ends where it was going. */
  const cut = () => {
    const t = turn.current;
    if (t) settle(t.way === "on" || (!t.way && t.at !== t.first));
  };
  const learned = () => {
    taught = true;
    setUsed(true);
  };

  useImperativeHandle(ref, () => ({
    show: (p) => {
      learned();
      if (turn.current?.way === "on" && turn.current.to === p) return;
      cut();
      if (p === shown.current) return;
      if (calm() || !p.jewel!.gaps || !photo(shown.current)) {
        shown.current = p;
        return setWorn([p]);
      }
      const seen = inSight();
      begin({ to: p, start: seen[0], first: seen[0], at: seen[0], seen, way: "on" });
    },
  }));
  /* The page has been given another colour from elsewhere. */
  useLayoutEffect(() => {
    if (piece === shown.current || turn.current?.to === piece) return;
    cut();
    shown.current = piece;
    setWorn([piece]);
  }, [piece]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Once, and only if nobody has touched it: the next colour runs along the piece and is gone again. */
  useEffect(() => {
    if (!there || taught || calm()) return;
    const next = beside(1);
    let on = true;
    const t = window.setTimeout(async () => {
      await fetchInTurn([next.jewel!.src], () => on);
      if (!on || taught || turn.current || drag.current || window.scrollY > 40) return;
      const seen = inSight();
      begin({ to: next, start: seen[0], first: seen[0], at: seen[0], seen, way: "shown" });
    }, 900);
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [there]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (e: Touch) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const [dx, dy, dt] = [e.clientX - d.x, e.clientY - d.y, e.timeStamp - d.last.t];
    if (dt > 0) [d.speed, d.last] = [mix((e.clientX - d.last.x) / dt, d.speed, 0.4), { x: e.clientX, t: e.timeStamp }];
    if (Math.hypot(dx, dy) > 14) swiped.current = true;
    if (!d.on) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      const by = dx < 0 ? 1 : -1;
      swiped.current = true;
      learned();
      if (calm()) {
        /* Without motion the next colour is simply there. */
        if (Math.abs(dx) < 40) return;
        drag.current = null;
        shown.current = beside(by);
        setWorn([shown.current]);
        return onColour(shown.current);
      }
      cut();
      d.on = true;
      d.by = by;
      e.currentTarget.setPointerCapture(e.pointerId);
      const seen = inSight();
      const first = nearest(d.x, d.y, seen);
      begin({ to: beside(by), start: by > 0 ? first + 1 : first, first, at: first, seen });
      navigator.vibrate?.(5);
    }
    const t = turn.current;
    if (!t || t.way) return;
    const at = nearest(e.clientX, e.clientY, t.seen);
    if (at === t.at) return;
    t.at = at;
    navigator.vibrate?.(5);
    wake();
  };
  const letGo = (e: Touch) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const t = turn.current;
    if (!d.on || !t || t.way) return;
    /* A quick stroke counts however short it was, unless it went back at the end. */
    const quick = e.type === "pointerup" && e.timeStamp - d.last.t < 70 && -d.speed * d.by > 0.25;
    t.way = t.at !== t.first || quick ? "on" : "back";
    if (t.way === "on") navigator.vibrate?.(8);
    wake();
  };

  return (
    <div
      ref={box}
      className="ca-jewel ca-jewel--turns"
      data-in={there || undefined}
      style={standOf(piece)}
      onPointerDown={(e) => {
        swiped.current = false;
        if (!e.isPrimary || e.button) return;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, by: 0, speed: 0, last: { x: e.clientX, t: e.timeStamp } };
        void fetchInTurn([beside(1).jewel!.src, beside(-1).jewel!.src], () => true);
      }}
      onPointerMove={move}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onContextMenu={(e) => drag.current && e.preventDefault()}
    >
      <button type="button" onClick={() => !swiped.current && onTap()} aria-label={`${piece.name}. Open the photographs`}>
        {worn.map((p, i) => (
          <img
            key={p.handle}
            ref={(el) => {
              if (!el) return void coats.current.delete(p.handle);
              coats.current.set(p.handle, el);
              /* It was there before the page's program was. */
              if (el.complete && el.naturalWidth && !drawn.current.has(p.handle)) el.dispatchEvent(new Event("load"));
            }}
            src={p.jewel!.src}
            alt=""
            draggable={false}
            fetchPriority={i ? "auto" : "high"}
            style={{ aspectRatio: `1 / ${p.jewel!.ar}`, clipPath: i ? NONE : undefined }}
            onLoad={(e) => {
              const show = () => {
                drawn.current.add(p.handle);
                wake();
                if (there) return;
                setThere(true);
                tell.current.onIn();
              };
              e.currentTarget.decode().then(show, show);
            }}
            onError={(e) => {
              const el = e.currentTarget;
              const again = Number(el.dataset.again ?? 0);
              if (again > 4) return;
              el.dataset.again = String(again + 1);
              window.setTimeout(() => (el.src = el.src), 1500 * 2 ** again);
            }}
          />
        ))}
      </button>
      <p className="ca-jewel__hint" data-gone={used || !there || undefined} aria-hidden="true">
        Slide along the stones to change colour
      </p>
    </div>
  );
});
Jewel.displayName = "Jewel";

export default Jewel;
