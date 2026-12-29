import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Touch } from "react";
import { fetchInTurn } from "./bits";
import { calm, clamp, inOut, mix, NONE, stonesOf, stretch } from "./film";
import type { Piece, Shape, Stand } from "./types";

export type JewelHandle = {
  /** The stones turn to this colour, one after the other. */
  show: (piece: Piece) => void;
};
/** One clean border goes along the piece, always between two stones: on its right (`by` 1) or on its left (-1) everything has the colour of `to`. `edge`: where it is, counted in gaps; the thumb came down on the stone `first` and is on the stone `at`. `seen`: from which gap to which there is any stone on the screen. `way`: where the border goes once she has let go, or that nobody has touched it yet. `now`: what is drawn. */
type Turn = { to: Piece; gaps: Shape[]; by: number; first: number; at: number; edge: number; seen: [number, number]; way?: "on" | "back" | "shown"; since?: number; now?: number };
/** Where the border comes in, and where it is when all of it has turned. */
const endsOf = ({ by, seen: [left, right] }: Pick<Turn, "by" | "seen">) => (by > 0 ? [right, left] : [left, right]);
/** The thumb has gone on from where it came down, in the way it began. */
const onward = (t: Turn) => (t.first - t.at) * t.by > 0;

/** Where the close-up stands on the first screen. */
export const standOf = (piece: Piece) => {
  const { w, k, ax, x, mid, head = 1 } = piece.jewel!.stand;
  return { "--least": w[0], "--most": w[1], "--k": k, "--ax": ax, "--x": x, "--mid": mid, "--head": head } as CSSProperties;
};

/** A piece photographed as a whole: all of it in sight in the middle of its room, as large as the room lets it be. */
export const standWhole = ({ box: [left, top, wide], ar }: Piece["whole"]): Stand => {
  const high = wide * ar;
  return { w: [0.2, Math.min(1.25, 0.78 / wide)], k: 0.84 / high, ax: left + wide / 2, x: 0.5, mid: top + high / 2 };
};

const PASS = 2100; // so long it takes when the page shows by itself what a thumb can do
let taught = false;

/*
  The close-up on white, from edge to edge. A thumb drawn along it pulls the
  next colour in from the side it comes from, stone by stone; drawn back, it
  goes out again; let go, the rest follows. A tap opens the photographs.
*/
const Jewel = forwardRef<JewelHandle, {
  piece: Piece;
  /** The piece and its other colours. */
  family: Piece[];
  /** This is the colour she settled on. */
  onColour: (piece: Piece) => void;
  /** This is the colour to speak of while they turn: that of most of its stones, or the one they are going to. */
  onLean: (piece: Piece) => void;
  onTap: () => void;
  /** She wants to know how large it really is. */
  onReal: () => void;
  /** The photo is there. */
  onIn: () => void;
}>(({ piece, family, onColour, onLean, onTap, onReal, onIn }, ref) => {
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
  const tell = useRef({ onColour, onLean, onIn });
  tell.current = { onColour, onLean, onIn };
  const leant = useRef(piece);
  const lean = (to: Piece) => {
    if (leant.current === to) return;
    leant.current = to;
    tell.current.onLean(to);
  };
  /* What is there now is what the page is about. */
  const agree = () => {
    if (shown.current !== piece) tell.current.onColour(shown.current);
  };

  const photo = (p: Piece) => coats.current.get(p.handle);
  const arrived = (p: Piece) => {
    drawn.current.add(p.handle);
    wake();
    if (there) return;
    setThere(true);
    tell.current.onIn();
  };
  /* A stone has the one colour or the other, never both. The first colour stays whole beneath: they have the same outline, and one shadow. */
  const reveal = (t: Turn) => {
    const over = photo(t.to);
    const edge = Math.round(t.edge);
    if (!over || t.now === edge) return;
    t.now = edge;
    over.style.clipPath = t.by > 0 ? stretch(t.gaps, edge, t.gaps.length - 1) : stretch(t.gaps, 0, edge);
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
    const [start, end] = endsOf(t);
    if (t.way === "shown") {
      /* Fewer than half of the stones that are in sight, a moment's rest, and out again: so the name beneath is right all the while. */
      t.since ??= now;
      const k = (now - t.since) / PASS;
      if (k >= 1) return settle(false);
      const many = Math.floor((Math.abs(end - start) - 1) / 2);
      t.edge = start + Math.sign(end - start) * many * inOut(clamp(k < 0.5 ? k / 0.42 : (1 - k) / 0.42));
      reveal(t);
      return wake();
    }
    const goal = t.way === "on" ? end : t.way ? start : t.by > 0 ? t.at : t.at + 1;
    const step = (dt / 88) * Math.max(1, Math.abs(goal - t.edge));
    t.edge += clamp(goal - t.edge, -step, step);
    reveal(t);
    lean(t.way === "on" || (!t.way && Math.abs(t.edge - start) * 2 > Math.abs(end - start)) ? t.to : shown.current);
    if (t.edge !== goal) return wake();
    if (t.way) {
      settle(t.way === "on");
      agree();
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

  const begin = (is: Pick<Turn, "to" | "by" | "first" | "seen" | "way">) => {
    turn.current = { ...is, gaps: is.to.jewel!.gaps!, at: is.first, edge: endsOf(is)[0] };
    setWorn([shown.current, is.to]);
    if (is.way === "on") lean(is.to);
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
    if (t) settle(t.way === "on" || (!t.way && onward(t)));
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
      /* A colour that lies further to the right comes from the right. */
      begin({ to: p, by: family.indexOf(p) > family.indexOf(shown.current) ? 1 : -1, first: 0, seen: inSight(), way: "on" });
    },
  }));
  /* The page has been given another colour from elsewhere. */
  useLayoutEffect(() => {
    if (turn.current?.to === piece) return;
    if (piece !== shown.current) {
      cut();
      shown.current = piece;
      setWorn([piece]);
    }
    if (!turn.current) lean(piece);
  }, [piece]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Once, and only if nobody has touched it: the next colour comes in as if a thumb drew it, and goes out again. */
  useEffect(() => {
    if (!there || taught || calm()) return;
    const next = beside(1);
    let on = true;
    const t = window.setTimeout(async () => {
      await fetchInTurn([next.jewel!.src], () => on);
      if (!on || taught || turn.current || drag.current || window.scrollY > 40) return;
      begin({ to: next, by: 1, first: 0, seen: inSight(), way: "shown" });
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
      agree();
      d.on = true;
      d.by = by;
      e.currentTarget.setPointerCapture(e.pointerId);
      const seen = inSight();
      begin({ to: beside(by), by, first: nearest(d.x, d.y, seen), seen });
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
    t.way = onward(t) || quick ? "on" : "back";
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
        {piece.jewel!.shade && <img src={piece.jewel!.shade} alt="" draggable={false} fetchPriority="high" style={{ aspectRatio: `1 / ${piece.jewel!.ar}` }} />}
        {worn.map((p, i) => (
          <img
            key={p.handle}
            ref={(el) => {
              if (!el) return void coats.current.delete(p.handle);
              coats.current.set(p.handle, el);
              if (!el.complete || !el.naturalWidth || drawn.current.has(p.handle)) return;
              /* The first one was there before the page's program was: it is shown in the same moment. */
              if (there) el.dispatchEvent(new Event("load"));
              else arrived(p);
            }}
            src={p.jewel!.src}
            alt=""
            draggable={false}
            fetchPriority={i ? "auto" : "high"}
            decoding={i || document.documentElement.dataset.still === undefined ? "auto" : "sync"}
            style={{ aspectRatio: `1 / ${p.jewel!.ar}`, clipPath: i ? NONE : undefined }}
            onLoad={(e) => {
              const show = () => arrived(p);
              e.currentTarget.decode().then(show, show);
            }}
            onError={(e) => {
              const el = e.currentTarget;
              const again = Number(el.dataset.again ?? 0);
              if (again > 4) return;
              el.dataset.again = String(again + 1);
              window.setTimeout(() => (el.src = el.src), 1500 * 2 ** again); // eslint-disable-line no-self-assign -- it is asked for once more
            }}
          />
        ))}
      </button>
      <p className="ca-jewel__hint" data-gone={used || !there || undefined} aria-hidden="true">
        {family.length} colours: slide along the bracelet or tap a stone
      </p>
      {/* Where the hint was, once she has done it. */}
      <button type="button" className="ca-jewel__real" data-on={(used && there) || undefined} {...(used && there ? {} : { inert: "" })} onClick={() => !swiped.current && onReal()}>
        Shown larger. <u>See its real size</u>
      </button>
    </div>
  );
});
Jewel.displayName = "Jewel";

export default Jewel;
