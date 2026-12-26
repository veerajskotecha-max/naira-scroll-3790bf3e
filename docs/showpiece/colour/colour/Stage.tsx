import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fieldOf, oneLine, Pic } from "./bits";
import { between, beyond, calm, clamp, clipOf, covering, cutAt, cutOver, filling, FILM, FOLD, framed, IN, inBand, inOut, inWindow, mix, out, part, placed, poseOf, restOf, scaled, STAY, stonesOf, stretch, wayIn, within, zoom, type Box, type Frame, type Pose, type Rest } from "./film";
import { flood } from "./flood";
import { gemOn, type Gem, type GemFrame } from "./gem";
import type { Spot } from "./Stones";
import { PLACES, type Jewel, type Near, type Piece, type Place, type Shape } from "./types";

const HEAD = 58; // the header's height, which the word stays under
const CAP = 0.698; // the serif's capitals, in ems
const BASE = 0.779; // from the top of a line one em high down to its baseline
const SIDE = 14;
const show = (el: HTMLElement | null, on: boolean) => {
  if (el) el.style.visibility = on ? "inherit" : "hidden";
};
/* Where the letters stand in the piece: the part before them, and all the rest of it. */
const NEAR = 0.2; // the word is gone by then, and the piece is in one part again
const UNDER = 0.8;
const points = (shape: readonly (readonly number[])[]) => shape.map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`).join(",");
const nearOf = (j: Jewel) => `polygon(${points(j.near!)})`;
const farOf = (j: Jewel, w: number) => {
  /* It goes on a little way under the near part, every edge moved straight inwards, so no line shows where they meet. Over the shadow the two only touch, or it would be there twice. */
  const near = j.near as Near;
  const under = Math.max(UNDER, 1.7 / devicePixelRatio);
  const pts = near.map(([x, y]) => [x * w, y * w * j.ar]);
  const n = pts.length;
  const turn = Math.sign(pts.reduce((a, [x, y], i) => a + x * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * y, 0));
  const inwards = (i: number) => {
    const [[ax, ay], [bx, by]] = [pts[(i + n) % n], pts[(i + 1) % n]];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    return [(-(by - ay) / long) * turn, ((bx - ax) / long) * turn];
  };
  const hole = pts.map(([x, y], i) => {
    const [[ux, uy], [vx, vy]] = [inwards(i - 1), inwards(i)];
    const k = (near[i][2] * under) / Math.max(0.35, 1 + ux * vx + uy * vy);
    return [(x + (ux + vx) * k) / w, (y + (uy + vy) * k) / (w * j.ar)];
  });
  return `polygon(evenodd,-50% -50%,150% -50%,150% 150%,-50% 150%,-50% -50%,${points([...hole, hole[0]])},-50% -50%)`;
};

/* For a phone that cannot draw the lamp: a brighter copy of the photo, seen through a band that travels over it. */
const Glint = ({ src }: { src: string }) => (
  <span className="cl-glint" aria-hidden="true">
    <img src={src} alt="" draggable={false} />
  </span>
);

/* This phone could not draw the stone, or not fast enough. It is not asked again on the next page. */
let weak = false;
/* The light has shown once in this visit that the stones change their colour. */
let passed = false;

/** `next`: the colour her thumb is turning it to. `first`: the word is still to rise, and the piece to settle. */
type Sheet = { id: number; piece: Piece; next?: Piece; from?: Spot; first?: boolean };

/*
  One colour of the opening: its room, its word and its jewel. A new colour is
  a new sheet over the last one, uncovered through the cut of a stone that
  grows from the stone she touched. Or her thumb is drawn along the piece: then
  the next colour lies in the same sheet, its photograph over the first one,
  and is uncovered stone by stone; its room and its word come after. When all
  of it is there the first colour is taken out from under it.
*/
const SheetView = ({ sheet, alone, onLaid, onDone, onIn }: { sheet: Sheet; alone: boolean; onLaid: () => void; onDone: (id: number) => void; onIn?: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  /* Whose photo has come. */
  const [lit, setLit] = useState<Piece[]>([]);
  const { piece, next, from, id } = sheet;
  const both = next ? [piece, next] : [piece];
  const jewel = piece.jewel!;
  const inside = { aspectRatio: `1 / ${jewel.ar}`, "--come": jewel.fx > 0.9 ? "7%" : "-7%" } as CSSProperties;
  useLayoutEffect(onLaid, [piece, next]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!from) return;
    const el = box.current!;
    const r = el.getBoundingClientRect();
    const [x, y] = [from.x - r.left, from.y - r.top];
    const run = calm()
      ? el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease" })
      : flood(el, { x, y, w: r.width, h: r.height }, 480);
    run.onfinish = () => onDone(id);
    return () => run.cancel();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const room = (p: Piece) => {
    const { ground, ar } = p.jewel!;
    return (
      <span key={p.handle} className="cl-room" data-next={p === next || undefined} style={p === next ? { background: p.field } : undefined} aria-hidden="true">
        {ground && (
          <span className="cl-jewel" data-set="" style={{ aspectRatio: `1 / ${ar}` }}>
            <Pic className="cl-set" src={ground.src} style={{ left: `${ground.box[0] * 100}%`, top: `${ground.box[1] * 100}%`, width: `${(ground.box[2] - ground.box[0]) * 100}%`, height: `${(ground.box[3] - ground.box[1]) * 100}%` }} />
          </span>
        )}
      </span>
    );
  };
  const coat = (p: Piece, far?: boolean) => {
    const { mini, src, shade } = p.jewel!;
    const here = lit.includes(p);
    return (
      <span key={p.handle} className="cl-coat" data-next={p === next || undefined} data-lit={here || undefined}>
        {mini && p !== next && <img className="cl-jewel__mini" src={mini} alt="" draggable={false} />}
        {far ? (
          <Pic src={src} />
        ) : (
          <Pic
            src={src}
            alt={p === next ? "" : p.name}
            fetchPriority={from || p === next ? "auto" : "high"}
            onIn={() => {
              setLit((was) => [...was, p]);
              onIn?.();
            }}
          />
        )}
        {here && alone && !next && <Glint src={src} />}
        {far && shade && <img className="cl-shade" src={shade} alt="" draggable={false} />}
      </span>
    );
  };
  return (
    <div ref={box} className="cl-sheet" data-first={sheet.first || undefined} style={fieldOf(piece)}>
      {both.map(room)}
      {jewel.near && (
        <span className="cl-jewel" data-far="" aria-hidden="true">
          <span className="cl-jewel__in" style={inside}>
            {both.map((p) => coat(p, true))}
          </span>
        </span>
      )}
      {both.map((p) => (
        <span key={p.handle} className="cl-word" data-next={p === next || undefined} aria-hidden="true">
          {p.word!.split("|").map((line) => (
            <span key={line} className="cl-word__line">
              <span>
                <span>{line}</span>
              </span>
            </span>
          ))}
        </span>
      ))}
      <span className="cl-jewel">
        <span className="cl-jewel__in" style={inside}>
          {both.map((p) => coat(p))}
        </span>
      </span>
    </div>
  );
};

/* The stones turning to another colour, counted from one gap between them to the next. */
type Turn = {
  to: Piece;
  /** The gap it starts from, the stone her thumb came down on, and the one it is on now. */
  start: number;
  first: number;
  at: number;
  /** From where to where they have turned. */
  from: number;
  till: number;
  /** Between which gaps there is any of it on the screen. */
  seen: [number, number];
  /** How much of the new room is there; whether the word is to be the new one, and how far that has come. */
  room: number;
  over: boolean;
  word: number;
  /** She has let go: it goes on to the end by itself, or back. Or it is no more than the light that shows the next colour as it passes. */
  then?: "on" | "back" | "seen";
};
const WORD = 420; // for one word to sink and the other to rise
const DEEP = 1.04; // so many ems under its place a word is behind the stones
/* How far under its place each of the two words is, in ems. */
const sunk = (t: number) => [DEEP * part(t, 0, 0.42) ** 2, DEEP * (1 - out(part(t, 0.3, 1)))];

/** How far the film has come: the opening, inside it, the triptych. */
export type At = 0 | 1 | 2;
export type StageHandle = {
  to: (screens: number) => void;
  /** Floods the opening with another colour of the family, from a spot on the screen. */
  show: (piece: Piece, from: Spot) => void;
  bandRect: (place: Place) => DOMRect | null;
};
/** How much of its own outline a pearl or a polished face opens to: the rest of it stays round her as a frame. */
const RIM = 0.94;
const budOf = (shape: Shape, ar: number) => {
  const pts = shape.map(([x, y]) => [x, y * ar]);
  const [area, round] = pts.reduce(([m, l], [x, y], i) => {
    const [u, v] = pts[(i + 1) % pts.length];
    return [m + (x * v - u * y) / 2, l + Math.hypot(u - x, v - y)];
  }, [0, 0]);
  const [xs, ys] = [0, 1].map((k) => shape.map((p) => p[k]));
  const half = Math.abs(area) / round;
  const mid = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
  return { x: mid(xs), y: mid(ys), wide: Math.max(...xs) - Math.min(...xs), thin: half / round < 0.045 ? half * 1.35 : 0 };
};
/** Where the film rests, in screens of scroll. */
export const HER = IN + STAY * 0.8;
export const LOOK = FILM - 0.06;

/*
  The opening of a product page. The jewel stands giant in the light it was
  photographed in, on its stone's own colour, its word threaded through it.
  Her thumb is the lamp: the stones light up under it. As she scrolls the camera
  goes into one of them, or through the hoop: she is there, in the window of
  the stone, or in the page's colour until her own floods in from the piece she
  wears; then her picture draws together into one strip, and under it lie the
  two pieces to wear it with. Nothing takes over the scroll: the stage is
  sticky, and every frame is a position of the page.
*/
const Stage = forwardRef<StageHandle, {
  piece: Piece;
  /** Said beside her once she fills the screen: how large it is. */
  note?: ReactNode;
  foot: ReactNode;
  head: ReactNode;
  /** One strip of the triptych, drawn for its size. */
  band: (place: Place, w: number, h: number) => ReactNode;
  /** All three strips are hers: light runs down them once. */
  whole?: boolean;
  /** What lies over the three of them once she wears them all, drawn for their size. */
  over?: (w: number, h: number) => ReactNode;
  onAt?: (at: At) => void;
  onIn?: () => void;
  /** The same piece in other colours. A thumb drawn along it turns it to the one after, or the one before. */
  family?: Piece[];
  /** The colour it has been turned to. */
  onColour?: (piece: Piece) => void;
  /** A tap on the jewel, or on her. */
  onTap?: (from: Spot, her: boolean) => void;
}>(({ piece, note, foot, head, band, whole, over, family = [], onAt, onIn, onColour, onTap }, ref) => {
  const scene = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const sheetsBox = useRef<HTMLDivElement>(null);
  const her = useRef<HTMLDivElement>(null);
  const herIn = useRef<HTMLDivElement>(null);
  const herOn = useRef<HTMLSpanElement>(null);
  const tri = useRef<HTMLDivElement>(null);
  const footBox = useRef<HTMLDivElement>(null);
  const noteBox = useRef<HTMLParagraphElement>(null);
  const sayBox = useRef<HTMLParagraphElement>(null);
  const dimBox = useRef<HTMLElement>(null);
  const endBox = useRef<HTMLDivElement>(null);
  const endWord = useRef<HTMLSpanElement>(null);
  const endGem = useRef<HTMLSpanElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);
  const gem = useRef<Gem | null>(null);
  const plain = useRef(weak);
  const redo = useRef<() => void>(() => {});
  /* A thumb on the jewel: where it is, or null once it is gone. */
  const light = useRef<(at: Spot | null) => void>(() => {});
  /* The lamp goes over the piece by itself, in so many milliseconds; and the piece it has the photo of. */
  const strike = useRef<(ms: number) => void>(() => {});
  const litFor = useRef<Piece>();
  /* It is her that is to be seen, no longer the piece alone. */
  const hers = useRef(false);
  const [awake, setAwake] = useState(false);
  /* Which photo of her has come: then the few dots that stood in for it go. */
  const [come, setCome] = useState<string>();
  const [size, setSize] = useState({ w: 0, h: 0, all: 0 });
  const [sheets, setSheets] = useState<Sheet[]>([{ id: 0, piece, first: true }]);
  const count = useRef(0);
  const shown = useRef(piece);
  const live = useRef(piece);
  live.current = piece;
  const sheetsNow = useRef(sheets);
  sheetsNow.current = sheets;

  const here = useRef(false);
  const arrived = useCallback(() => {
    if (here.current) return;
    here.current = true;
    setAwake(true);
    onIn?.();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* A thumb drawn along the stones: it starts, goes on, and lets go; or another colour comes in between. */
  const draw = useRef<{ start: (at: Spot, by: 1 | -1) => boolean; go: (at: Spot) => void; end: (speed: number, taken?: boolean) => void; drop: () => void; back: () => void; pass: () => void; busy: () => boolean }>({ start: () => false, go: () => {}, end: () => {}, drop: () => {}, back: () => {}, pass: () => {}, busy: () => false });
  /* The colour that is there came by her thumb. */
  const byThumb = useRef(false);
  const kin = useRef(family);
  kin.current = family;
  const turnedTo = useRef(onColour);
  turnedTo.current = onColour;
  const beside = (by: 1 | -1) => kin.current[(kin.current.indexOf(shown.current) + by + kin.current.length) % kin.current.length];

  const lay = useCallback((next: Piece, from?: Spot) => {
    if (next === shown.current) return draw.current.back();
    draw.current.drop();
    shown.current = next;
    count.current += 1;
    const id = count.current;
    /* The one at the bottom covers the screen, whatever the ones above it are doing. */
    setSheets((was) => (from ? [...(was.length > 3 ? [was[0], ...was.slice(-2)] : was), { id, piece: next, from }] : [{ id, piece: next }]));
  }, []);
  /* A colour that came from anywhere else, such as the address. On a page that is not to be seen yet it is simply there. */
  useEffect(() => {
    if (piece !== shown.current) lay(piece, stage.current?.closest("[inert]") ? undefined : { x: window.innerWidth / 2, y: window.innerHeight * 0.8 });
  }, [piece, lay]);
  const done = useCallback((id: number) => setSheets((was) => was.filter((s) => s.id >= id)), []);

  useImperativeHandle(ref, () => ({
    to: (screens) => {
      const el = scene.current;
      if (el) window.scrollTo({ top: el.offsetTop + screens * (stage.current?.clientHeight ?? 0), behavior: calm() ? "auto" : "smooth" });
    },
    show: lay,
    bandRect: (place) => tri.current?.querySelector(`[data-slot="${place}"]`)?.getBoundingClientRect() ?? null,
  }));

  useLayoutEffect(() => {
    const el = stage.current!;
    const quiet = calm();
    const t3 = tri.current!;
    const slots = [...t3.querySelectorAll<HTMLElement>("[data-slot]")];
    let raf = 0;
    let now = -1;
    let last = 0;
    let atNow = -1;
    let slow = 0;
    let W = 0;
    let H = 0;
    let F = 0;
    let rest: Rest;
    let way = { ax: 0.5, ay: 0.5, w: 1 };
    let hold: [number, number] = [0, 0];
    let own: Box = { x: 0, y: 0, w: 0, h: 0 };
    let herBase = 1;
    let herFull = { w: 1, x: 0, y: 0 };
    /* Where the last word stands. */
    let endAt = 0;
    /* How wide the jewel is laid out: never wider than its photo has dots, or an iPhone holds several screens of nothing in memory. */
    let laid = 1;
    let sheetEls: { words: HTMLElement[]; jewels: HTMLElement[]; shades: HTMLElement[] }[] = [];
    let turn: Turn | null = null;
    /* What the next colour lies in: its room, and its photograph behind the word and before it; and the photographs it takes the place of. */
    let nexts: { room: HTMLElement | null; coats: HTMLElement[]; olds: HTMLElement[] } = { room: null, coats: [], olds: [] };
    let shownJewels: Jewel[] = [];
    let drawing = false;
    /* What shows her in the stone on this pass. It is chosen only before the way in and after it, so the stone never changes under the thumb. */
    let pick: Gem | null = null;
    let film: GemFrame | null = null;
    /* The lamp: where it stands and how bright it is. A thumb moves it, or the scroll, or the phone itself when she turns it in her hand; and it goes over the piece by itself once. */
    const lamp = { x: 0, y: 0, on: 0 };
    let stroke: { from: number; ms: number } | null = null;
    let turned: { x: number; y: number; till: number } | null = null;
    let level: [number, number] | null = null;
    let stands: Pose = { w: 1, ax: 0, ay: 0, x: 0, y: 0, turn: 0 };
    /* How far the scroll has taken the word down behind the piece, in ems. */
    let down = 0;
    let mid = 0;
    /* A pearl or a polished face: its middle, how wide its outline is, and whether it is so narrow that it opens along a line, from which half its width is so much. */
    let bud = { x: 0.5, y: 0.5, wide: 1, thin: 0 };
    let [footHigh, sayHigh, noteHigh] = [0, 0, 0];
    /* How long one frame of this phone is at its best: some are held at thirty a second, and that is not a phone that falls behind. */
    let [beat, got, before] = [99, 0, 0];
    const probe = (time: number) => {
      if (before) beat = Math.min(beat, time - before);
      before = time;
      if (++got < 14) requestAnimationFrame(probe);
    };
    requestAnimationFrame(probe);
    /* Where the band of light stands on the jewel: 0 left of it, 1 right of it. */
    let lit = 1;
    let thumb: Spot | null = null;
    let [midX, jewelW] = [0, 1];

    const measure = () => {
      const me = live.current;
      const jewel = me.jewel!;
      W = el.clientWidth;
      H = el.clientHeight;
      /* The price bar covers the rest. */
      F = t3.offsetTop + t3.offsetHeight;
      const all = <T extends HTMLElement>(box: Element, what: string) => [...box.querySelectorAll<T>(what)];
      const laid_ = [...sheetsBox.current!.children];
      sheetEls = laid_.map((s) => ({ words: all(s, ".cl-word"), jewels: all(s, ".cl-jewel"), shades: all(s, ".cl-shade") }));
      shownJewels = sheetsNow.current.map((x) => x.piece.jewel!);
      const top = laid_[laid_.length - 1];
      nexts = { room: top.querySelector(".cl-room[data-next]"), coats: all(top, ".cl-coat[data-next]"), olds: all(top, ".cl-coat:not([data-next])") };
      all(top, ".cl-room:not([data-next])").forEach((r) => r.style.removeProperty("opacity"));
      nexts.olds.forEach((c) => c.style.removeProperty("clip-path"));
      /* Every line of the word runs the width of the screen, up to a height there is room for. */
      const most = Math.min(W * 0.46, H * 0.235);
      const fits = sheetEls.map(({ words }) =>
        words.map((word) => {
          const lines = [...word.children] as HTMLElement[];
          lines.forEach((l) => (l.style.fontSize = "100px"));
          return Math.min(most, ...lines.map((l) => ((W - SIDE * 2) / ((l.firstElementChild as HTMLElement).offsetWidth || 1)) * 100));
        }),
      );
      const lines = me.word!.split("|").length;
      const foot_ = footBox.current!.offsetTop - 6;
      /* One size for every colour of a family, so the piece stands still when its stones change. */
      /* Two of a family's words have a stroke that swings up over their capitals, and it stays clear of the header. */
      rest = restOf(jewel, W, HEAD + (me.family ? 10 : 0), foot_, me.family ? Math.min(most, W * 0.37) : fits[fits.length - 1][0], lines, CAP);
      sheetEls.forEach(({ words, jewels }, k) => {
        const { piece: one, next: two } = sheetsNow.current[k];
        words.forEach((word, n) => {
          const fs = me.family ? Math.min(fits[k][n], rest.size) : rest.size;
          /* Each word stands as high as it needs to among the claws. */
          const base = rest.base + ((jewel.up ?? 0) - ((n ? two! : one).jewel!.up ?? 0)) * rest.size * CAP;
          const rows = [...word.children] as HTMLElement[];
          rows.forEach((l, i) => {
            l.style.fontSize = `${fs.toFixed(2)}px`;
            l.style.top = `${(base - (rows.length - 1 - i) * fs * CAP * 1.18 - fs * BASE).toFixed(2)}px`;
          });
        });
        laid = Math.min(rest.pose.w, 1288 / (window.devicePixelRatio || 1));
        jewels.forEach((j) => (j.style.width = `${laid.toFixed(2)}px`));
      });
      /* Into a stone the camera goes until its flat top is all round the screen. */
      const { door } = jewel;
      way = wayIn(door.table ? { ...door, clear: scaled(door.table, 0.9) } : door.polish ? { ...door, clear: scaled(door.clip, RIM * 0.97) } : door, jewel.ar, W, H, (jewel.tilt ?? 0) + (door.roll ?? 0));
      if (door.polish) bud = budOf(door.clip, jewel.ar);
      mid = rest.pose.y + ((jewel.foot - jewel.top) / 2) * jewel.ar * rest.pose.w;
      hold = placed([[way.ax, way.ay]], rest.pose, jewel.ar)[0];
      gem.current?.size(W, glass.current!.clientHeight);
      herFull = framed(me.her, W, H, 1, 0.5, 0.62, F);
      herBase = herFull.w;
      herIn.current!.style.width = endGem.current!.style.width = `${herBase.toFixed(2)}px`;
      /* The last word is as wide as the screen. An earring and a necklace hang into it from above, a bracelet and a ring stand in its foot: laid across the middle they would strike it out. It stays clear of what is said under it. */
      const word = endWord.current!;
      word.style.fontSize = "100px";
      const fs = Math.min(W * 0.33, ((W - SIDE * 2) / (word.offsetWidth || 1)) * 100);
      word.style.fontSize = `${fs.toFixed(2)}px`;
      const high = fs * CAP;
      const [highest, lowest] = [me.her.gem.box[1], me.her.gem.box[3]].map((y) => herFull.y + y * me.her.ar * herFull.w);
      endAt = clamp(me.place === "hand" ? highest - high * 0.84 : me.place === "neck" ? lowest - high * 0.3 : herFull.y + me.her.fy * me.her.ar * herFull.w - high * 0.08, HEAD + 8, noteBox.current!.offsetTop - 14 - high);
      /* How far each of the things that are said goes to be behind the price. */
      [footHigh, sayHigh, noteHigh] = [footBox, sayBox, noteBox].map((b) => b.current!.offsetHeight + parseFloat(getComputedStyle(b.current!).bottom) - (H - F) + 4);
      const slot = slots.find((s) => s.dataset.slot === me.place)!;
      const strip = slot.parentElement!;
      own = { x: 0, y: strip.offsetTop + slot.offsetTop, w: slot.offsetWidth, h: slot.offsetHeight };
      setSize((was) => (was.w === own.w && was.h === own.h ? was : { w: own.w, h: own.h, all: strip.offsetHeight }));
      letters();
      now = -1;
    };
    /* The letters stand before a part of the piece, and the lamp must not shine there as if they were gold: they are drawn once more, for it alone, one by one where the page has set them. */
    let rows: { word: number; fs: number; foot: number; signs: [string, number][] }[] = [];
    const letters = (moving?: boolean) => {
      const g = gem.current;
      const words = sheetEls[sheetEls.length - 1]?.words;
      if (!g || !words || !W) return;
      if (!moving) {
        const left = el.getBoundingClientRect().left;
        const range = document.createRange();
        rows = words.flatMap((w, word) =>
          ([...w.children] as HTMLElement[]).map((line) => {
            const text = line.firstElementChild!.firstElementChild!.firstChild as Text;
            const fs = parseFloat(line.style.fontSize);
            const signs = [...text.data].map((c, i): [string, number] => {
              range.setStart(text, i);
              range.setEnd(text, i + 1);
              return [c.toUpperCase(), range.getBoundingClientRect().left - left];
            });
            return { word, fs, foot: parseFloat(line.style.top) + fs * BASE, signs };
          }),
        );
      }
      /* While they move only the part of the picture they are in is drawn again. */
      const from = moving ? Math.max(0, Math.floor(Math.min(...rows.map((r) => r.foot - r.fs * 1.2)))) : 0;
      const till = moving ? Math.ceil(Math.max(...rows.map((r) => r.foot))) + 1 : glass.current!.clientHeight;
      const mask = Object.assign(document.createElement("canvas"), { width: W, height: till - from });
      const pen = mask.getContext("2d")!;
      pen.translate(0, -from);
      const under = deeper();
      const { near, ar } = live.current.jewel!;
      /* Letters that stand behind all of it keep no light from it. */
      for (const { word, fs, foot, signs } of near ? rows : []) {
        pen.save();
        pen.beginPath();
        pen.rect(0, foot - fs * 1.4, W, fs * 1.4 + 0.5);
        pen.clip();
        pen.font = `${fs}px "Velista", serif`;
        if (under[word] < 1.03) signs.forEach(([c, x]) => pen.fillText(c, x, foot + under[word] * fs));
        pen.restore();
      }
      if (near) {
        pen.globalCompositeOperation = "destination-out";
        pen.beginPath();
        placed(near.map(([x, y]) => [x, y]), rest.pose, ar).forEach(([x, y]) => pen.lineTo(x, y));
        pen.fill();
      }
      g.letters(mask, moving ? from : undefined);
    };

    /* The lamp still has the photo of the colour before: every facet is in the same place, so its light may go out in peace. */
    const kindred = () => !!live.current.family && litFor.current?.family === live.current.family;
    /* What the graphics chip draws over the page: the lamp's light, and over that the way in. */
    const paint = () => {
      const g = gem.current;
      const lit_ = !!g && lamp.on > 0 && g.lit() && (litFor.current === live.current || kindred());
      show(glass.current, !!film || lit_);
      if (lit_) g.shine({ pose: stands, ar: live.current.jewel!.ar, x: lamp.x, y: lamp.y, r: Math.min(W * 0.34, 210), on: lamp.on, word: [0, down < DEEP ? 1 : 0] });
      if (film) pick!.draw(film, lit_);
      drawing = !!film || lit_;
    };
    /* Moves the lamp on by one frame. Answers whether there is more to come. */
    const glow = (time: number, dt: number) => {
      const other = litFor.current !== live.current;
      if (quiet || !gem.current?.lit() || (other && !kindred())) {
        lamp.on = 0;
        return false;
      }
      let [x, y, to] = [lamp.x, lamp.y, 0];
      if (other) stroke = null;
      else if (thumb) [x, y, to] = [thumb.x, thumb.y - 54, 1];
      else if (now > 0.004) {
        const k = part(now, 0, IN * 0.52);
        [x, y, to] = [mix(0.06, 1.02, k) * W, mix(mid + 0.08 * H, H * 0.42, k), Math.min(1, k * 14, (1 - k) * 3)];
        stroke = null;
      } else if (stroke) {
        const k = clamp((time - stroke.from) / stroke.ms);
        [x, y, to] = [mix(-0.12, 1.12, inOut(k)) * W, mid + mix(0.1, -0.1, inOut(k)) * H, Math.min(1, k * 7, (1 - k) * 4)];
        if (k >= 1) stroke = null;
      } else if (turned && turned.till > time) [x, y, to] = [turned.x, turned.y, 1];
      /* Clear stones turned out of dark ones would burn out under as much light as those need. */
      if (turn?.to.jewel!.light?.clear && !litFor.current?.jewel!.light?.clear) to *= 1 - 0.62 * turn.room;
      const follow = lamp.on < 0.03 ? 1 : 1 - Math.exp(-dt / 70);
      [lamp.x, lamp.y] = [mix(lamp.x, x, follow), mix(lamp.y, y, follow)];
      lamp.on = mix(lamp.on, to, 1 - Math.exp(-dt / (to > lamp.on ? 90 : other ? 110 : 320)));
      /* It is out before the strips come, however fast she goes there. */
      if (now > 0.004) lamp.on = Math.min(lamp.on, clamp((1 - part(now, 0, IN * 0.52)) * 3));
      if (!to && lamp.on < 0.006) lamp.on = 0;
      return lamp.on > 0 || !!stroke;
    };
    strike.current = (ms) => {
      stroke = { from: performance.now(), ms };
      wake();
    };
    /* The phone turned in her hand moves the light as it would on the piece itself. How she holds it is level; only a turn from there counts. */
    const lean = ({ gamma, beta }: DeviceOrientationEvent) => {
      if (gamma === null || beta === null || thumb || stroke || now > 0.004) return;
      level ??= [gamma, beta];
      const [x, y] = [gamma - level[0], beta - level[1]];
      level = [level[0] + x * 0.03, level[1] + y * 0.03];
      if (Math.hypot(x, y) < 1.4 || Math.abs(x) > 60) return;
      turned = { x: W * (0.5 + clamp(x / 12, -0.6, 0.6)), y: mid + clamp(y / 24, -0.25, 0.25) * H, till: performance.now() + 420 };
      wake();
    };
    const leans = !quiet && typeof DeviceOrientationEvent === "function" && !("requestPermission" in DeviceOrientationEvent);
    if (leans) window.addEventListener("deviceorientation", lean, { passive: true });

    /* Without the lamp: the light that ran along the jewel once goes where the thumb goes from then on. */
    const shine = (to: number, dt: number) => {
      const bands = quiet ? [] : [...sheetsBox.current!.lastElementChild!.querySelectorAll<HTMLElement>(".cl-glint")];
      const band = bands[0];
      if (!band || (!band.dataset.held && to === 1)) return true;
      if (!band.dataset.held) {
        const now_ = /matrix\(([^)]+)\)/.exec(getComputedStyle(band).transform)?.[1].split(",")[4];
        lit = now_ ? clamp((+now_ / band.offsetWidth + 0.7) / 1.4) : 1;
        bands.forEach((b) => (b.dataset.held = "yes"));
      }
      lit = Math.abs(to - lit) < 0.004 ? to : lit + (to - lit) * (1 - Math.exp(-dt / 90));
      const x = (lit * 140 - 70).toFixed(2);
      bands.forEach((b) => {
        b.style.transform = `translate3d(${x}%,0,0)`;
        (b.firstElementChild as HTMLElement).style.transform = `translate3d(${-x}%,0,0)`;
      });
      return lit === to;
    };
    light.current = (at) => {
      if (quiet) return;
      if (at && !thumb) {
        const r = sheetsBox.current!.lastElementChild?.querySelector(".cl-jewel:not([data-far])")?.getBoundingClientRect();
        if (!r) return;
        [midX, jewelW] = [r.left + r.width / 2, rest.pose.w];
        stroke = null;
      }
      const box = at && el.getBoundingClientRect();
      thumb = at && box ? { x: at.x - box.left, y: at.y - box.top } : null;
      wake();
    };

    /* The stones turn one after the other as her thumb comes to them, and back as it goes back. Once she lets go the rest of them follow. The room is a breath behind, and when half of it is there the word sinks behind the stones and the new one rises. */
    const turning = (dt: number) => {
      const t = turn;
      if (!t || !nexts.room) return !!t;
      const { gaps } = t.to.jewel!;
      if (t.then === "seen") {
        /* The light goes over the piece for the first time, and where it is the next colour shows. */
        if (!stroke || now > 0.004 || !gem.current?.lit()) return settle();
        const at = mix(t.seen[0] - 0.9, t.seen[1] + 0.9, part(lamp.x, 0, W));
        [t.from, t.till] = [clamp(at - 0.62, ...t.seen), clamp(at + 0.62, ...t.seen)];
        reveal(gaps!, t);
        return true;
      }
      const [a, b] = t.then === "on" ? t.seen : t.then ? [t.start, t.start] : [Math.min(t.first, t.at), Math.max(t.first, t.at) + 1];
      const step = (dt / (t.then ? 52 : 90)) * Math.max(1, Math.abs(a - t.from), Math.abs(b - t.till));
      t.from += clamp(a - t.from, -step, step);
      t.till += clamp(b - t.till, -step, step);
      reveal(gaps!, t);
      const [v0, v1] = t.seen;
      const share = clamp((Math.min(t.till, v1) - Math.max(t.from, v0)) / (v1 - v0));
      const want = t.then === "on" ? 1 : t.then ? 0 : share;
      t.room += (want - t.room) * (1 - Math.exp(-dt / (t.then ? 85 : 130)));
      if (Math.abs(want - t.room) < 0.01) t.room = want;
      nexts.room.style.opacity = t.room.toFixed(3);
      t.over = t.then ? t.then === "on" : share > (t.over ? 0.36 : 0.52);
      const word = clamp(t.word + (t.over ? dt : -dt) / WORD);
      if (word !== t.word) {
        t.word = word;
        sink();
      }
      if (t.from !== a || t.till !== b || t.room !== want || word !== Number(t.over)) return true;
      return t.then ? settle() : false;
    };
    /* Where the words are, both for her thumb and for the scroll: under their own foot they are cut off, and that is behind the piece. */
    const deeper = () => sunk(turn?.word ?? 0).map((d) => Math.max(d, down));
    const sink = () => {
      const under = deeper();
      sheetEls.forEach(({ words }, k) =>
        words.forEach((w, i) => {
          for (const line of w.children) (line.firstElementChild as HTMLElement).style.transform = `translate3d(0,${(k === sheetEls.length - 1 ? under[i] : down).toFixed(4)}em,0)`;
          show(w, down < DEEP);
        }),
      );
      if (down < DEEP) letters(true);
    };
    const reveal = (gaps: Shape[], { from, till }: Turn) => {
      const [cut, rest_] = [stretch(gaps, from, till), beyond(gaps, from, till, Math.max(UNDER, 1.7 / devicePixelRatio) / stands.w)];
      nexts.coats.forEach((c) => (c.style.clipPath = cut));
      nexts.olds.forEach((c) => (c.style.clipPath = rest_));
    };
    /* All of it has turned: the first colour goes from under it. Or none of it has, and the second goes. */
    const settle = () => {
      const { to, then } = turn!;
      const on = then === "on";
      turn = null;
      if (on) [shown.current, byThumb.current] = [to, true];
      setSheets((was) => was.map((s, i) => (i === was.length - 1 ? { ...s, piece: on ? to : s.piece, next: undefined } : s)));
      if (on) turnedTo.current?.(to);
      return false;
    };
    /* The stone nearest to a spot on the screen. Along the piece it counts more than across it. */
    const nearest = (at: Spot, [v0, v1]: [number, number]) => {
      const { top: y0, left: x0 } = el.getBoundingClientRect();
      const mids = placed(stonesOf(shownJewels[shownJewels.length - 1].gaps!).map(([l, t, r, b]) => [(l + r) / 2, (t + b) / 2]), stands, live.current.jewel!.ar);
      let [best, least] = [v0, Infinity];
      for (let i = v0; i < v1; i++) {
        const far = Math.hypot(mids[i][0] - at.x + x0, (mids[i][1] - at.y + y0) * 0.5);
        if (far < least) [best, least] = [i, far];
      }
      return best;
    };
    /* From which gap to which there is any stone on the screen. */
    const inSight = (jewel: Jewel): [number, number] => {
      const seen = stonesOf(jewel.gaps!).flatMap(([l, t, r, b], i) => {
        const [[x0, y0], [x1, y1]] = placed([[l, (t + b) / 2], [r, (t + b) / 2]], stands, jewel.ar);
        return x1 > 6 && x0 < W - 6 && Math.max(y0, y1) > 0 && Math.min(y0, y1) < H ? [i] : [];
      });
      return [seen[0], seen[seen.length - 1] + 1];
    };
    const begin = (is: Pick<Turn, "to" | "start" | "first" | "seen" | "then">) => {
      turn = { ...is, at: is.first, from: is.start, till: is.start, room: 0, over: false, word: 0 };
      setSheets((was) => was.map((s, i) => (i === was.length - 1 ? { ...s, next: is.to, first: is.then && s.first } : s)));
      wake();
    };
    draw.current = {
      start: (at, by) => {
        const jewel = shownJewels[shownJewels.length - 1];
        if (quiet || !jewel.gaps || now > 0.02 || kin.current.length < 2) return false;
        if (turn) settle();
        const seen = inSight(jewel);
        const first = nearest(at, seen);
        begin({ to: beside(by), start: by > 0 ? first + 1 : first, first, seen });
        navigator.vibrate?.(5);
        return true;
      },
      pass: () => {
        const jewel = shownJewels[shownJewels.length - 1];
        if (quiet || turn || thumb || !jewel.gaps || now > 0.004 || kin.current.length < 2 || sheetsNow.current.length > 1) return;
        const seen = inSight(jewel);
        begin({ to: beside(1), start: seen[0], first: seen[0], seen, then: "seen" });
      },
      busy: () => !!turn,
      go: (at) => {
        if (!turn || turn.then) return;
        const i = nearest(at, turn.seen);
        if (i === turn.at) return;
        turn.at = i;
        navigator.vibrate?.(5);
        wake();
      },
      end: (speed, taken) => {
        if (!turn || turn.then) return;
        const many = Math.abs(turn.at - turn.first);
        turn.then = many > 0 || (!taken && Math.abs(speed) > 0.25) ? "on" : "back";
        if (turn.then === "on") navigator.vibrate?.(9);
        wake();
      },
      drop: () => {
        turn = null;
      },
      back: () => {
        if (!turn || turn.then === "seen") return;
        turn.then = "back";
        wake();
      },
    };

    const frame = (s: number) => {
      const me = live.current;
      const jewel = me.jewel!;
      const { door, ar } = jewel;
      const tilt = jewel.tilt ?? 0;
      el.toggleAttribute("data-moving", s > 0.004);
      /* 1. Into the piece: one steady move, about the stone. */
      const a = part(s, 0, IN);
      const t = a * a * (3 - 2 * a);
      const go = inOut(part(a, 0, 0.8));
      const pose: Pose = { w: zoom(rest.pose.w, way.w, t), ax: way.ax, ay: way.ay, x: mix(hold[0], W / 2, go), y: mix(hold[1], H / 2, go), turn: mix(tilt, tilt + (door.roll ?? 0), inOut(a)) };
      const through = a >= 1;
      stands = pose;
      /* The word goes down behind the piece while the camera starts, and what stands under the piece behind the price. */
      const sank = DEEP * inOut(part(a, 0.012, 0.18));
      if (sank !== down || now < 0) {
        down = sank;
        sink();
      }
      /* From a certain nearness on the close-up is drawn by the canvas alone, which can put it out of focus. */
      const veil = door.table || door.polish ? part(a, 0.2, 0.34) : 0;
      const veiled = veil >= 1 && !!pick && pick === gem.current && pick.ready() && pick.lit();
      /* The rim of an opening that goes past this close to the lens is no more than a veil. */
      const dense = door.table || door.polish ? 1 : 1 - inOut(part(pose.w / W, 7.5, 12.5));
      sheetEls.forEach(({ jewels, shades }, i) => {
        const j = shownJewels[i];
        shades.forEach((shade) => (shade.style.opacity = String(1 - part(a, 0.08, NEAR))));
        jewels.forEach((el) => {
          el.style.transform = poseOf(pose, ar, laid);
          const far = el.dataset.far !== undefined;
          show(el, !through && (!veiled || (!!door.polish && el.dataset.set !== undefined)) && dense > 0 && !(far && a >= NEAR));
          el.style.opacity = dense < 1 ? dense.toFixed(3) : "";
          if (j?.near && el.dataset.set === undefined) el.style.clipPath = far ? farOf(j, rest.pose.w) : a < NEAR ? nearOf(j) : "none";
        });
      });
      footBox.current!.style.transform = `translate3d(0,${(footHigh * inOut(part(a, 0.012, 0.2))).toFixed(1)}px,0)`;
      show(footBox.current, a < 0.2);

      /* 2. Her. In the window of a stone, and in a mirror, she is as she is; behind an opening she stands in the page's colour until her own comes in. */
      const c = part(s, IN + STAY, IN + STAY + FOLD);
      const { table, polish } = door;
      const clear = !!(table || polish);
      const n = clear ? Number(through) : part(s, IN * 0.9, IN + STAY * 0.76);
      const [ox, oy] = [me.her.fx, me.her.fy * me.her.ar];
      if (a <= 0.02 || n >= 1) pick = !quiet && gem.current?.ready() ? gem.current : null;
      else if (pick && (pick !== gem.current || !pick.ready())) pick = null;
      const drawn = !!pick && n < 1 && (polish ? a > 0.055 : clear ? a > 0.02 : n > 0);
      const coming = part(a, 0.04, 0.34);
      const opened = part(a, 0.06, 0.3);
      /* What is polished opens from its middle on, as far as its own rim: that stays as the frame. */
      const grown = polish ? RIM * out(part(a, 0.05, 0.42)) : 0;
      const outline = through ? null : table ? placed(table, pose, ar) : polish ? placed(scaled(door.clip, RIM), pose, ar) : null;
      const window_ = outline && polish && !bud.thin ? placed(scaled(door.clip, Math.max(grown, 0.001)), pose, ar) : outline;
      const inStone = outline ? (bud.thin && polish ? filling(within(me.her, outline, W, H), me.her.ar, ...reach(outline)) : inWindow(me.her, window_ ?? outline, herFull, W, F, part(a, 0.4, 1))) : herFull;
      const near = { w: herFull.w * 1.9, x: W / 2 - ox * herFull.w * 1.9, y: H * 0.5 - oy * herFull.w * 1.9 };
      const behind = clear ? inStone : covering(between(me.her, near, herFull, out(part(s, IN * 0.3, IN + STAY * 0.4))), me.her.ar, W, F);
      const [px, py] = me.her.at ? [me.her.at[0], me.her.at[1] * me.her.ar] : [ox, oy];
      const [mx, my] = clear ? [herFull.x + px * herFull.w, herFull.y + py * herFull.w] : [behind.x + px * behind.w, behind.y + py * behind.w];
      film = drawn
        ? {
            pose,
            ar,
            tone: door.tone ?? [0, 0.5, 1],
            her: { ...behind, ar: me.her.ar },
            broken: 1 - out(part(a, 0.08, 0.42)),
            glass: 1 - inOut(part(a, 0.3, 0.72)),
            kind: table ? "window" : polish ? "opening" : "open",
            own: { x: mx, y: my, r: cutOver(mx, my, W, H) * n * n },
            /* A lens blurs by so much of the screen, whatever the photo's size there: a pearl or a panel much less than the stone she is behind. */
            pane: clear && !through ? { edge: table ? clamp(pose.w * 0.0016, 1.5, 14) : 0.7 + 3 * part(a, 0.4, 0.9), veil, blur: ((table ? 34 : 9) * Math.pow(part(a, 0.28, 0.8), 1.4) * 1288) / pose.w } : undefined,
            top: table && window_ ? { shape: window_, clear: opened } : undefined,
            open: polish ? { x: bud.x, y: bud.y, k: bud.thin ? 1 : Math.max(grown, 0.001), shut: bud.thin * (1 - grown), wide: bud.wide * pose.w * (bud.thin ? 1 : grown) } : undefined,
          }
        : null;
      paint();
      /* Under the canvas, which covers it, her photo is there before the canvas goes. */
      const seen = clear ? (through || a >= 0.95 ? 1 : drawn ? 0 : table ? inOut(opened) : Number(a > 0.05)) : part(a, 0.28, 0.58);
      show(her.current, seen > 0 && c < 1);
      /* Where her photo stands, on the page or on the canvas. */
      let standing = behind;
      if (seen > 0 && c < 1) {
        const h = her.current!;
        let f = behind;
        h.style.opacity = through ? "1" : String(seen);
        h.toggleAttribute("data-through", through);
        if (!through) h.style.clipPath = window_ && !drawn ? clipOf(window_) : "none";
        else if (c > 0) {
          const k = inOut(c);
          const [y0, y1] = [mix(0, own.y, k), mix(F, own.y + own.h, k)];
          const band_ = inBand(me.her, me.place, own.w, own.h);
          f = filling(between(me.her, herFull, { w: band_.w, x: band_.x, y: own.y + band_.y }, k), me.her.ar, 0, y0, W, y1);
          h.style.clipPath = `inset(${y0.toFixed(1)}px 0 ${(H - y1).toFixed(1)}px 0)`;
        } else h.style.clipPath = "none";
        if (!drawn) standing = f;
        herIn.current!.style.transform = `translate3d(${f.x.toFixed(2)}px,${f.y.toFixed(2)}px,0) scale(${(f.w / herBase).toFixed(5)})`;
        const [cx, cy, bw, bh] = [px * herBase, py * herBase, herBase, herBase * me.her.ar];
        show(herOn.current, clear || (n > 0 && !drawn));
        herOn.current!.style.clipPath = clear || n >= 1 || drawn ? "none" : cutAt(cx, cy, cutOver(cx, cy, bw, bh) * n * n);
      }
      /* Whatever is said on the way rises from behind the price, in full, and goes back there. While the stone opens it is named. */
      const told = sayBox.current ? Math.min(out(part(a, 0.16, 0.3)), 1 - inOut(part(a, 0.5, 0.64))) : 0;
      show(sayBox.current, told > 0);
      if (sayBox.current && told > 0) sayBox.current.style.transform = `translate3d(0,${((1 - told) * sayHigh).toFixed(1)}px,0)`;
      if (dimBox.current) {
        show(dimBox.current, told > 0);
        dimBox.current.style.opacity = told.toFixed(3);
      }
      /* And once she is there, the sentence ends: its last word stands behind what she wears, until her picture draws together. */
      const ended = clear ? part(a, 0.78, 0.97) : part(s, IN, IN + STAY * 0.9);
      const left = inOut(part(c, 0, 0.32));
      show(endBox.current, ended > 0 && left < 1);
      if (ended > 0 && left < 1) {
        endBox.current!.style.clipPath = c > 0 ? her.current!.style.clipPath : "none";
        endGem.current!.style.transform = `translate3d(${standing.x.toFixed(2)}px,${standing.y.toFixed(2)}px,0) scale(${(standing.w / herBase).toFixed(5)})`;
        endWord.current!.style.transform = `translate3d(0,${mix(H, endAt, out(ended) * (1 - left)).toFixed(1)}px,0)`;
      }
      /* What it measures is said where it can be seen: under her, on a band of the page's colour. */
      const said = Math.min(out(part(s, IN * 0.88, IN * 1.02)), 1 - inOut(part(c, 0, 0.2)));
      show(noteBox.current, said > 0);
      if (noteBox.current && said > 0) noteBox.current.style.transform = `translate3d(0,${((1 - said) * noteHigh).toFixed(1)}px,0)`;

      /* 3. The triptych lies under her picture, which draws together into her own strip like a curtain. */
      show(t3, c > 0);
      t3.toggleAttribute("data-ready", c >= 1);
      const at: At = c > 0.3 ? 2 : s > 0.01 ? 1 : 0;
      hers.current = a > 0.45;
      if (at !== atNow) {
        atNow = at;
        onAt?.(at);
      }
    };

    const reach = (shape: Shape): [number, number, number, number] => {
      const xs = shape.map(([x]) => x);
      const ys = shape.map(([, y]) => y);
      return [Math.max(0, Math.min(...xs)), Math.max(0, Math.min(...ys)), Math.min(W, Math.max(...xs)), Math.min(H, Math.max(...ys))];
    };
    const where = () => Math.max(0, Math.min(FILM, -scene.current!.getBoundingClientRect().top / Math.max(1, H)));
    const tick = (time: number) => {
      let target = where();
      /* Without motion the camera does not travel: the page goes from one still picture to the next. */
      if (quiet) target = target < IN * 0.6 ? 0 : target < IN + STAY + FOLD * 0.4 ? IN + STAY * 0.8 : FILM;
      const dt = Math.min(64, Math.max(4, time - last));
      last = time;
      /* A phone that falls behind while the stone is drawn gets it with fewer dots, and if that is not enough, on the next pass the plain one. The lamp's own way over a new piece does not count: the phone is busy with everything else then. */
      slow = drawing && !stroke ? (dt > Math.max(16, beat) * 1.6 ? slow + 1 : Math.max(0, slow - 0.34)) : 0;
      if (slow > 5) {
        slow = 0;
        if (!gem.current?.less()) plain.current = weak = true;
      }
      if (plain.current && gem.current && !drawing) {
        gem.current.end();
        gem.current = null;
      }
      const [was, bright] = [now, lamp.on];
      const turns = turning(dt);
      const glows = glow(time, dt);
      const stood = target > 0.004 || !!gem.current || shine(thumb ? clamp((thumb.x - midX) / jewelW / 1.4 + 0.5) : 1, dt);
      /* A short glide behind the thumb takes the steps out of a wheel or a weak phone. */
      now = now < 0 || quiet || Math.abs(target - now) < 0.0006 ? target : now + (target - now) * (1 - Math.exp(-dt / 55));
      if (now !== was) frame(now);
      else if (glows || bright) paint();
      raf = now === target && stood && !glows && !turns ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const again = () => {
      measure();
      frame(quiet ? 0 : where());
      wake();
    };
    redo.current = again;
    measure();
    frame(where());
    window.addEventListener("scroll", wake, { passive: true });
    const ro = new ResizeObserver(again);
    ro.observe(el);
    /* "ready" can answer before the word's lettering has been asked for, so it is asked for by name. */
    document.fonts?.load('100px "Velista"', "NAIRA").then(again, () => {});
    document.fonts?.addEventListener?.("loadingdone", again);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      if (leans) window.removeEventListener("deviceorientation", lean);
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", again);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* The light is set up at once and given its photographs when the page is quiet. A new colour brings its own. */
  const { clip, table, polish } = piece.jewel!.door;
  const cut = !!(table || polish);
  useEffect(() => {
    if (calm() || plain.current) return;
    try {
      gem.current ??= gemOn(glass.current!, () => {
        gem.current = null;
        plain.current = true;
        redo.current();
      });
    } catch {
      gem.current = null;
    }
    const g = gem.current;
    if (!g) return void (plain.current = weak = true);
    g.size(glass.current!.clientWidth, glass.current!.clientHeight);
    g.field(piece.field);
    if (awake) g.photos(piece.her.on, polish ? { shape: clip, ar: piece.jewel!.ar } : undefined).then((ok) => ok && redo.current());
  }, [awake, piece]); // eslint-disable-line react-hooks/exhaustive-deps
  /* The lamp goes over the piece once when it has come, and faster over every new colour as soon as that has flooded in. */
  const struck = useRef(false);
  useEffect(() => {
    const g = gem.current;
    const { src, light: lamp } = piece.jewel!;
    stage.current!.toggleAttribute("data-lamp", !!g && !!lamp);
    if (!awake || !g || !lamp) return;
    let on = true;
    let t = 0;
    const bring = () => {
      /* Not while the stones turn: the phone has enough to do. */
      if (draw.current.busy()) return void (t = window.setTimeout(bring, 140));
      g.light(src, lamp.map, lamp.glints, lamp.pale, lamp.round).then(async (ok) => {
        if (!on) return;
        if (!ok) return void stage.current?.removeAttribute("data-lamp");
        litFor.current = piece;
        redo.current();
        if (struck.current) return strike.current(900);
        struck.current = true;
        /* The first time it shows, as it passes, that the piece can be had in other colours; once that photo is here. */
        const next = piece.jewel!.gaps && kin.current.length > 1 && !passed && window.scrollY < 4 ? beside(1).jewel!.src : undefined;
        const has = next && (await Promise.race([Object.assign(new Image(), { src: next }).decode().then(() => true, () => false), new Promise<false>((no) => window.setTimeout(no, 1500))]));
        if (!on) return;
        strike.current(has ? 2100 : 1700);
        if (has) {
          passed = true;
          draw.current.pass();
        }
      });
    };
    t = window.setTimeout(bring, byThumb.current ? 90 : struck.current ? 520 : 0);
    byThumb.current = false;
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [awake, piece]);
  useEffect(() => () => void (gem.current?.end(), (gem.current = null)), []);
  /* Asked for stillness, there is no film, and nothing it would have begun to say. */
  const [still, setStill] = useState(false);
  useLayoutEffect(() => setStill(calm()), []);
  useLayoutEffect(() => {
    if (still) redo.current();
  }, [still]);

  /* On a very slow line, or for a thumb that does not wait, the rest is let in anyway. */
  useEffect(() => {
    const t = window.setTimeout(arrived, 4000);
    /* The jump to the top of a new page is a scroll as well, but not hers. */
    const on = () => window.scrollY > 8 && arrived();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", on);
    };
  }, [arrived]);

  const drag = useRef<{ id: number; x: number; y: number; on?: boolean; last: Spot & { t: number }; speed: number } | null>(null);
  /* A stroke is not a tap, and a thumb held on the stone to see it shine is not one either. */
  const swiped = useRef(false);
  const since = useRef(0);
  const letGo = (taken?: boolean) => {
    if (drag.current?.on) draw.current.end(drag.current.speed, taken);
    drag.current = null;
    light.current(null);
  };
  /* The photographs of the two colours beside this one are made ready while her thumb comes down. */
  const warm = useRef<HTMLImageElement[]>([]);
  const ownAt = PLACES.indexOf(piece.place);
  /* "One stone", says the film on the way in, and here "of 47", which the shop knows only about. Without the film nothing was begun, and the piece says its own word. */
  const [first, ...more] = piece.jewel!.last.split(" ");
  const ends = still ? (
    oneLine(piece.word!)
  ) : piece.links ? (
    <>
      {first}
      <small>about</small>
      {more}
    </>
  ) : (
    piece.jewel!.last
  );
  const [gx0, gy0, gx1, gy1] = piece.her.gem.box;
  return (
    <section ref={scene} className="cl-scene" data-under={cut ? undefined : ""} style={{ "--film": FILM } as CSSProperties} aria-label={piece.name}>
      <div ref={stage} className="cl-stage" data-awake={awake || undefined}>
        <div
          ref={sheetsBox}
          className="cl-sheets"
          onClick={(e) => {
            if (!swiped.current && (!e.detail || e.timeStamp - since.current < 420)) onTap?.({ x: e.clientX, y: e.clientY }, hers.current);
          }}
          onPointerDown={(e) => {
            swiped.current = false;
            since.current = e.timeStamp;
            if (!e.isPrimary || e.button) return;
            const at = { x: e.clientX, y: e.clientY };
            drag.current = { id: e.pointerId, ...at, last: { ...at, t: e.timeStamp }, speed: 0 };
            light.current(at);
            if (family.length > 1)
              warm.current = ([1, -1] as const).map((by) => {
                const photo = Object.assign(new Image(), { src: beside(by).jewel!.src });
                photo.decode?.().catch(() => {});
                return photo;
              });
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") light.current({ x: e.clientX, y: e.clientY });
            const d = drag.current;
            if (!d || d.id !== e.pointerId) return;
            const at = { x: e.clientX, y: e.clientY };
            light.current(at);
            const [dx, dy, dt] = [at.x - d.x, at.y - d.y, e.timeStamp - d.last.t];
            if (dt > 0) [d.speed, d.last] = [mix((at.x - d.last.x) / dt, d.speed, 0.4), { ...at, t: e.timeStamp }];
            if (Math.abs(dx) > 14) swiped.current = true;
            if (d.on) return draw.current.go(at);
            if (family.length < 2 || Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
            const by = dx < 0 ? 1 : -1;
            if (draw.current.start({ x: d.x, y: d.y }, by)) {
              d.on = swiped.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              draw.current.go(at);
            } else if (calm() && Math.abs(dx) > 43 && window.scrollY < window.innerHeight * 0.1) {
              /* Without motion the next colour is simply there. */
              const next = beside(by);
              drag.current = null;
              lay(next, at);
              onColour?.(next);
            }
          }}
          onContextMenu={(e) => drag.current && e.preventDefault()}
          onPointerUp={() => letGo()}
          onPointerCancel={() => letGo(true)}
          onPointerLeave={() => letGo()}
        >
          {sheets.map((s) => (
            <SheetView key={s.id} sheet={s} alone={sheets.length === 1} onLaid={() => redo.current()} onDone={done} onIn={s.id === 0 ? () => requestAnimationFrame(() => requestAnimationFrame(arrived)) : undefined} />
          ))}
        </div>
        {piece.jewel!.door.dim && <i ref={dimBox} className="cl-dim" aria-hidden="true" />}
        <p ref={sayBox} className="cl-one cl-big" data-right={piece.jewel!.door.right} aria-hidden="true">
          {piece.jewel!.door.say.split("|").map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <div ref={her} className="cl-her" data-under={cut ? undefined : ""} aria-hidden="true">
          <div ref={herIn} className="cl-her__in" style={{ aspectRatio: `1 / ${piece.her.ar}` }}>
            {/* A new colour is a new photo: the old one must not stand there until it has come. */}
            {awake && piece.her.mini && <img key={piece.her.mini} className="cl-her__mini" data-off={come === (cut ? piece.her.on : piece.her.duo) || undefined} src={piece.her.mini} alt="" draggable={false} />}
            {awake && !cut && <Pic key={piece.her.duo} src={piece.her.duo} onIn={() => setCome(piece.her.duo)} />}
            <span ref={herOn} className="cl-her__on">
              {awake && <Pic key={piece.her.on} src={piece.her.on} onIn={() => cut && setCome(piece.her.on)} />}
            </span>
          </div>
        </div>
        <canvas ref={glass} className="cl-gem" aria-hidden="true" />
        <div ref={endBox} className="cl-end" aria-hidden="true">
          <span ref={endWord} className="cl-big">
            {ends}
          </span>
          <span ref={endGem} style={{ aspectRatio: `1 / ${piece.her.ar}` }}>
            {awake && <Pic key={piece.her.gem.src} src={piece.her.gem.src} style={{ left: `${gx0 * 100}%`, top: `${gy0 * 100}%`, width: `${(gx1 - gx0) * 100}%`, height: `${(gy1 - gy0) * 100}%` }} />}
          </span>
        </div>
        <p ref={noteBox} className="cl-note">{note}</p>
        <div ref={tri} className="cl-tri" data-whole={whole || undefined}>
          <div className="cl-tri__head">
            {head}
          </div>
          <div className="cl-tri__bands">
            {PLACES.map((place, i) => (
              <div key={place} className="cl-slot" data-slot={place} data-own={place === piece.place || undefined} data-side={i < ownAt ? "over" : i > ownAt ? "under" : undefined}>
                {awake && size.w > 0 && band(place, size.w, size.h)}
              </div>
            ))}
            {awake && size.w > 0 && over?.(size.w, size.all)}
          </div>
        </div>
        <div ref={footBox} className="cl-foot">
          {foot}
        </div>
      </div>
    </section>
  );
});
Stage.displayName = "Stage";

export default Stage;
