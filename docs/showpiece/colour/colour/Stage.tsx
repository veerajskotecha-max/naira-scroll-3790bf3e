import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fieldOf, Pic } from "./bits";
import { between, calm, clamp, clipOf, covering, cutAt, cutOver, filling, FILM, FOLD, framed, IN, inBand, inOut, inWindow, mix, out, part, placed, poseOf, restOf, scaled, STAY, wayIn, wideOver, within, zoom, type Box, type Frame, type Pose, type Rest } from "./film";
import { flood } from "./flood";
import { gemOn, type Gem } from "./gem";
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
const NEAR = 0.27; // the word is gone by then, and the piece is in one part again
const UNDER = 0.8;
const points = (shape: readonly (readonly number[])[]) => shape.map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`).join(",");
const nearOf = (j: Jewel) => `polygon(${points(j.near!)})`;
const farOf = (j: Jewel, w: number) => {
  /* It goes on a little way under the near part, every edge moved straight inwards, so no line shows where they meet. Over the shadow the two only touch, or it would be there twice. */
  const near = j.near as Near;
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
    const k = (near[i][2] * UNDER) / Math.max(0.35, 1 + ux * vx + uy * vy);
    return [(x + (ux + vx) * k) / w, (y + (uy + vy) * k) / (w * j.ar)];
  });
  return `polygon(evenodd,-50% -50%,150% -50%,150% 150%,-50% 150%,-50% -50%,${points([...hole, hole[0]])},-50% -50%)`;
};

/* A brighter copy of the photo, seen through a band that travels over it. */
const Glint = ({ src }: { src: string }) => (
  <span className="cl-glint" aria-hidden="true">
    <img src={src} alt="" draggable={false} />
  </span>
);

/* This phone could not draw the stone, or not fast enough. It is not asked again on the next page. */
let weak = false;

type Sheet = { id: number; piece: Piece; from?: Spot };

/*
  One colour of the opening: its field, its word and its jewel. A new colour is
  a new sheet over the last one, uncovered through the cut of a stone that
  grows from the stone she touched.
*/
const SheetView = ({ sheet, alone, onLaid, onDone, onIn }: { sheet: Sheet; alone: boolean; onLaid: () => void; onDone: (id: number) => void; onIn?: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);
  const { piece, from, id } = sheet;
  const jewel = piece.jewel!;
  const inside = { aspectRatio: `1 / ${jewel.ar}`, "--come": jewel.fx > 0.9 ? "7%" : "-7%" } as CSSProperties;
  useLayoutEffect(() => {
    onLaid();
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
  return (
    <div ref={box} className="cl-sheet" data-first={from ? undefined : ""} style={fieldOf(piece)}>
      {jewel.ground && (
        <span className="cl-jewel" data-set="" aria-hidden="true" style={{ aspectRatio: `1 / ${jewel.ar}` }}>
          <Pic className="cl-set" src={jewel.ground.src} style={{ left: `${jewel.ground.box[0] * 100}%`, top: `${jewel.ground.box[1] * 100}%`, width: `${(jewel.ground.box[2] - jewel.ground.box[0]) * 100}%`, height: `${(jewel.ground.box[3] - jewel.ground.box[1]) * 100}%` }} />
        </span>
      )}
      {jewel.near && (
        <span className="cl-jewel" data-far="" aria-hidden="true">
          <span className="cl-jewel__in" data-lit={lit || undefined} style={inside}>
            {jewel.mini && <img className="cl-jewel__mini" src={jewel.mini} alt="" draggable={false} />}
            <Pic src={jewel.src} />
            {lit && alone && <Glint src={jewel.src} />}
            {jewel.shade && <img className="cl-shade" src={jewel.shade} alt="" draggable={false} />}
          </span>
        </span>
      )}
      <span className="cl-word" aria-hidden="true">
        {piece.word!.split("|").map((line) => (
          <span key={line} className="cl-word__line">
            <span>{line}</span>
          </span>
        ))}
      </span>
      <span className="cl-jewel">
        <span className="cl-jewel__in" data-lit={lit || undefined} style={inside}>
          {jewel.mini && <img className="cl-jewel__mini" src={jewel.mini} alt="" draggable={false} />}
          <Pic
            src={jewel.src}
            alt={piece.name}
            fetchPriority={from ? "auto" : "high"}
            onIn={() => {
              setLit(true);
              onIn?.();
            }}
          />
          {lit && alone && <Glint src={jewel.src} />}
        </span>
      </span>
    </div>
  );
};

/** How far the film has come: the opening, inside it, the triptych. */
export type At = 0 | 1 | 2;
export type StageHandle = {
  to: (screens: number) => void;
  /** Floods the opening with another colour of the family, from a spot on the screen. */
  show: (piece: Piece, from: Spot) => void;
  bandRect: (place: Place) => DOMRect | null;
};
/** Where the film rests, in screens of scroll. */
export const HER = IN + STAY * 0.8;
export const LOOK = FILM - 0.06;

/*
  The opening of a product page. The jewel stands giant in the light it was
  photographed in, on its stone's own colour, its word threaded through it.
  Under the thumb the camera goes into one of its stones, or through the hoop:
  she is there, in the window of the stone, or in the page's colour until her
  own floods in from the piece she wears; then her picture draws together
  into one strip, and under it lie the two pieces to wear it with. Nothing
  takes over the scroll: the stage is sticky, and every frame is a position of
  the page.
*/
const Stage = forwardRef<StageHandle, {
  piece: Piece;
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
  /** A thumb moved sideways over the jewel: the colour after it, or the one before. Answers whether there was one. */
  onSwipe?: (by: 1 | -1, from: Spot) => boolean;
  /** A tap on the jewel, or on her. */
  onTap?: (from: Spot) => void;
}>(({ piece, foot, head, band, whole, over, onAt, onIn, onSwipe, onTap }, ref) => {
  const scene = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const sheetsBox = useRef<HTMLDivElement>(null);
  const her = useRef<HTMLDivElement>(null);
  const herIn = useRef<HTMLDivElement>(null);
  const herOn = useRef<HTMLSpanElement>(null);
  const faceBox = useRef<HTMLSpanElement>(null);
  const tri = useRef<HTMLDivElement>(null);
  const footBox = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);
  const gem = useRef<Gem | null>(null);
  const plain = useRef(weak);
  const redo = useRef<() => void>(() => {});
  /* A thumb on the jewel: where it is, or null once it is gone. */
  const light = useRef<(x: number | null) => void>(() => {});
  const [awake, setAwake] = useState(false);
  /* Which photo of her has come: then the few dots that stood in for it go. */
  const [come, setCome] = useState<string>();
  const [size, setSize] = useState({ w: 0, h: 0, all: 0 });
  const [sheets, setSheets] = useState<Sheet[]>([{ id: 0, piece }]);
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

  const lay = useCallback((next: Piece, from?: Spot) => {
    if (next === shown.current) return;
    shown.current = next;
    count.current += 1;
    const id = count.current;
    /* The one at the bottom covers the screen, whatever the ones above it are doing. */
    setSheets((was) => [...(was.length > 3 ? [was[0], ...was.slice(-2)] : was), { id, piece: next, from }]);
  }, []);
  /* A colour that came from anywhere else, such as the address. */
  useEffect(() => {
    if (piece !== shown.current) lay(piece, { x: window.innerWidth / 2, y: window.innerHeight * 0.8 });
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
    let rest: Rest;
    let way = { ax: 0.5, ay: 0.5, w: 1 };
    let hold: [number, number] = [0, 0];
    /* How much larger than the flat top of the stone the window must become to let the whole screen through. */
    let wide = 1;
    let own: Box = { x: 0, y: 0, w: 0, h: 0 };
    let herBase = 1;
    let herFull = { w: 1, x: 0, y: 0 };
    /* How wide the jewel is laid out: never wider than its photo has dots, or an iPhone holds several screens of nothing in memory. */
    let laid = 1;
    let sheetEls: { word: HTMLElement; jewels: HTMLElement[]; shade: HTMLElement | null }[] = [];
    let shownJewels: Jewel[] = [];
    let drawing = false;
    /* What shows her in the stone on this pass. It is chosen only before the way in and after it, so the stone never changes under the thumb. */
    let pick: Gem | null = null;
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
    let thumb: number | null = null;
    let [midX, jewelW] = [0, 1];

    const measure = () => {
      const me = live.current;
      const jewel = me.jewel!;
      W = el.clientWidth;
      H = el.clientHeight;
      sheetEls = [...sheetsBox.current!.children].map((s) => ({ word: s.querySelector<HTMLElement>(".cl-word")!, jewels: [...s.querySelectorAll<HTMLElement>(".cl-jewel")], shade: s.querySelector<HTMLElement>(".cl-shade") }));
      shownJewels = sheetsNow.current.map((x) => x.piece.jewel!);
      /* Every line of the word runs the width of the screen, up to a height there is room for. */
      const most = Math.min(W * 0.46, H * 0.235);
      const fits = sheetEls.map(({ word }) => {
        const lines = [...word.children] as HTMLElement[];
        lines.forEach((l) => (l.style.fontSize = "100px"));
        return Math.min(most, ...lines.map((l) => ((W - SIDE * 2) / ((l.firstElementChild as HTMLElement).offsetWidth || 1)) * 100));
      });
      const lines = me.word!.split("|").length;
      const foot_ = footBox.current!.offsetTop - 6;
      /* One size for every colour of a family, so the piece stands still when its stones change. */
      rest = restOf(jewel, W, HEAD, foot_, me.family ? Math.min(most, W * 0.37) : fits[fits.length - 1], lines, CAP);
      sheetEls.forEach(({ word, jewels }, k) => {
        const fs = me.family ? Math.min(fits[k], rest.size) : rest.size;
        const base = rest.base;
        const all = [...word.children] as HTMLElement[];
        all.forEach((l, i) => {
          l.style.fontSize = `${fs.toFixed(2)}px`;
          l.style.top = `${(base - (all.length - 1 - i) * fs * CAP * 1.18 - fs * BASE).toFixed(2)}px`;
        });
        laid = Math.min(rest.pose.w, 1288 / (window.devicePixelRatio || 1));
        jewels.forEach((j) => (j.style.width = `${laid.toFixed(2)}px`));
      });
      way = wayIn(jewel.door, jewel.ar, W, H, (jewel.tilt ?? 0) + (jewel.door.roll ?? 0));
      hold = placed([[way.ax, way.ay]], rest.pose, jewel.ar)[0];
      wide = jewel.door.table ? 1.09 * wideOver(placed(jewel.door.table, { w: way.w, ax: way.ax, ay: way.ay, x: W / 2, y: H / 2, turn: (jewel.tilt ?? 0) + (jewel.door.roll ?? 0) }, jewel.ar), W, H) : 1;
      gem.current?.size(W, glass.current!.clientHeight);
      herFull = framed(me.her, W, H, 1);
      herBase = herFull.w;
      herIn.current!.style.width = `${herBase.toFixed(2)}px`;
      if (faceBox.current) faceBox.current.style.width = `${rest.pose.w.toFixed(2)}px`;
      const slot = slots.find((s) => s.dataset.slot === me.place)!;
      const strip = slot.parentElement!;
      own = { x: 0, y: strip.offsetTop + slot.offsetTop, w: slot.offsetWidth, h: slot.offsetHeight };
      setSize((was) => (was.w === own.w && was.h === own.h ? was : { w: own.w, h: own.h, all: strip.offsetHeight }));
      now = -1;
    };

    /* The light that ran along the jewel once goes where the thumb goes from then on. */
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
    light.current = (x) => {
      if (quiet) return;
      if (x !== null && thumb === null) {
        const r = sheetsBox.current!.lastElementChild?.querySelector(".cl-jewel:not([data-far])")?.getBoundingClientRect();
        if (!r) return;
        [midX, jewelW] = [r.left + r.width / 2, rest.pose.w];
      }
      thumb = x;
      wake();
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
      const gone = part(a, 0.08, NEAR);
      sheetEls.forEach(({ word, jewels, shade }, i) => {
        const j = shownJewels[i];
        if (shade) shade.style.opacity = String(1 - gone);
        jewels.forEach((el) => {
          el.style.transform = poseOf(pose, ar, laid);
          const far = el.dataset.far !== undefined;
          show(el, !through && !(far && a >= NEAR));
          if (j?.near && el.dataset.set === undefined) el.style.clipPath = far ? farOf(j, rest.pose.w) : a < NEAR ? nearOf(j) : "none";
        });
        word.style.transform = `translate3d(0,${(-H * 0.32 * t).toFixed(1)}px,0)`;
        word.style.opacity = String(1 - gone);
        show(word, a < NEAR);
      });
      const f0 = footBox.current!;
      f0.style.opacity = String(1 - part(s, 0.02, 0.16));
      f0.style.transform = `translate3d(0,${(-22 * part(s, 0, 0.2)).toFixed(1)}px,0)`;
      show(f0, s < 0.16);

      /* 2. Her, first in the stone's colour, then in her own. */
      const c = part(s, IN + STAY, IN + STAY + FOLD);
      /* A stone with a flat top is a window: she is in it as she is from the start. A mirror, or an opening, shows her in the page's colour first. */
      const top = door.table;
      const n = top ? (through ? 1 : 0) : part(s, IN * 0.9, IN + STAY * 0.76);
      const [ox, oy] = [me.her.fx, me.her.fy * me.her.ar];
      const edge = placed(door.clip, pose, ar);
      const face = door.face && door.box ? door.box : null;
      if (a <= 0.02 || n >= 1) pick = !quiet && gem.current?.ready() ? gem.current : null;
      else if (pick && (pick !== gem.current || !pick.ready())) pick = null;
      const drawn = !!pick && n < 1 && (face ? a > 0.02 : n > 0);
      const coming = top ? part(a, 0.02, 0.12) : part(a, 0.04, 0.4);
      const broken = 1 - inOut(part(a, 0.22, 0.86));
      const glassy = 1 - inOut(part(a, 0.5, 0.98));
      const window_ = top && !through ? scaled(placed(top, pose, ar), mix(1, wide, inOut(part(a, 0.46, 0.92)))) : null;
      const opened = out(part(a, 0.05, 0.3));
      const inStone = window_ ? inWindow(me.her, window_, herFull, W, H, part(a, 0.52, 1)) : face && !through ? within(me.her, edge, W, H) : herFull;
      const near = { w: herFull.w * 1.9, x: W / 2 - ox * herFull.w * 1.9, y: H * 0.5 - oy * herFull.w * 1.9 };
      const behind = face ? inStone : covering(between(me.her, near, herFull, out(part(s, IN * 0.3, IN + STAY * 0.4))), me.her.ar, W, H);
      const [px, py] = me.her.at ? [me.her.at[0], me.her.at[1] * me.her.ar] : [ox, oy];
      const [mx, my] = face ? [herFull.x + px * herFull.w, herFull.y + py * herFull.w] : [behind.x + px * behind.w, behind.y + py * behind.w];
      show(glass.current, drawn);
      if (drawn)
        pick!.draw({
          pose,
          ar,
          box: face ?? [0, 0, 1, 1],
          tone: door.tone ?? [0, 0.5, 1],
          her: { ...behind, ar: me.her.ar },
          broken,
          glass: glassy,
          light: a * 0.9 + n * 0.6,
          kind: !face ? "open" : door.skin ? "skin" : "cut",
          bend: door.skin ?? 0,
          show: coming,
          own: { x: mx, y: my, r: cutOver(mx, my, W, H) * n * n },
          pane: window_ && opened > 0 ? { shape: scaled(window_, opened), ring: Math.min(30, 0.2 * (Math.max(...window_.map(([x]) => x)) - Math.min(...window_.map(([x]) => x)))), on: 1 - part(a, 0.74, 0.94) } : undefined,
        });
      drawing = drawn;
      /* Under the canvas, which covers it, her photo is there before the canvas goes. */
      const seen = top ? (through || a >= 0.95 ? 1 : drawn ? 0 : Number(opened > 0)) : face ? (drawn && n < 0.5 ? 0 : through ? 1 : coming) : part(a, 0.28, 0.58);
      show(her.current, seen > 0 && c < 1);
      if (seen > 0 && c < 1) {
        const h = her.current!;
        let f: Frame;
        if (face) {
          f = through ? herFull : top ? inStone : filling(inStone, me.her.ar, ...reach(edge));
          if (faceBox.current) {
            faceBox.current.style.transform = poseOf(pose, ar, rest.pose.w);
            faceBox.current.style.opacity = String(glassy);
          }
        } else f = behind;
        show(faceBox.current, !!face && !top && !through);
        h.style.opacity = through ? "1" : String(seen);
        h.toggleAttribute("data-through", through);
        if (!through) h.style.clipPath = !window_ ? clipOf(edge) : drawn ? "none" : clipOf(scaled(window_, opened));
        else if (c > 0) {
          const k = inOut(c);
          const [y0, y1] = [mix(0, own.y, k), mix(H, own.y + own.h, k)];
          const band_ = inBand(me.her, me.place, own.w, own.h);
          f = filling(between(me.her, herFull, { w: band_.w, x: band_.x, y: own.y + band_.y }, k), me.her.ar, 0, y0, W, y1);
          h.style.clipPath = `inset(${y0.toFixed(1)}px 0 ${(H - y1).toFixed(1)}px 0)`;
        } else h.style.clipPath = "none";
        herIn.current!.style.transform = `translate3d(${f.x.toFixed(2)}px,${f.y.toFixed(2)}px,0) scale(${(f.w / herBase).toFixed(5)})`;
        const [cx, cy, bw, bh] = [px * herBase, py * herBase, herBase, herBase * me.her.ar];
        show(herOn.current, !!top || (n > 0 && (!drawn || (!!face && n >= 0.5))));
        herOn.current!.style.clipPath = top || n >= 1 || drawn ? "none" : cutAt(cx, cy, cutOver(cx, cy, bw, bh) * n * n);
      }

      /* 3. The triptych lies under her picture, which draws together into her own strip like a curtain. */
      show(t3, c > 0);
      t3.toggleAttribute("data-ready", c >= 1);
      const at: At = c > 0.3 ? 2 : s > 0.1 ? 1 : 0;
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
      /* A phone that falls behind while the stone is drawn gets it with fewer dots, and if that is not enough, on the next pass the plain one. */
      slow = drawing ? (dt > Math.max(16, beat) * 1.6 ? slow + 1 : Math.max(0, slow - 0.34)) : 0;
      if (slow > 5) {
        slow = 0;
        if (!gem.current?.less()) plain.current = weak = true;
      }
      if (plain.current && gem.current && !drawing) {
        gem.current.end();
        gem.current = null;
      }
      const was = now;
      const stood = target > 0.004 || shine(thumb !== null ? clamp((thumb - midX) / jewelW / 1.4 + 0.5) : 1, dt);
      /* A short glide behind the thumb takes the steps out of a wheel or a weak phone. */
      now = now < 0 || quiet || Math.abs(target - now) < 0.0006 ? target : now + (target - now) * (1 - Math.exp(-dt / 55));
      if (now !== was) frame(now);
      raf = now === target && stood ? 0 : requestAnimationFrame(tick);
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
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", again);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* What she is seen in is set up at once and given its photographs when the page is quiet. A new colour brings its own. */
  const { face, table } = piece.jewel!.door;
  const cut = !!face;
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
    if (awake) g.photos(piece.her.on, table ? undefined : face && piece.her.duo, face).then((ok) => ok && redo.current());
  }, [face, table, awake, piece]);
  useEffect(() => () => void (gem.current?.end(), (gem.current = null)), []);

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

  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const letGo = () => {
    drag.current = null;
    light.current(null);
  };
  const ownAt = PLACES.indexOf(piece.place);
  return (
    <section ref={scene} className="cl-scene" data-under={cut ? undefined : ""} style={{ "--film": FILM } as CSSProperties} aria-label={piece.name}>
      <div ref={stage} className="cl-stage" data-awake={awake || undefined}>
        <div
          ref={sheetsBox}
          className="cl-sheets"
          data-swipe={onSwipe ? "" : undefined}
          onClick={(e) => {
            if (!swiped.current) onTap?.({ x: e.clientX, y: e.clientY });
          }}
          onPointerDown={(e) => {
            swiped.current = false;
            if (!e.isPrimary || e.button) return;
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            light.current(e.clientX);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || d.id !== e.pointerId) return;
            light.current(e.clientX);
            const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
            if (Math.abs(dx) > 14) swiped.current = true;
            if (!onSwipe || Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
            /* A long stroke goes on through the colours. */
            if (onSwipe(dx < 0 ? 1 : -1, { x: e.clientX, y: e.clientY })) drag.current = { id: d.id, x: e.clientX - Math.sign(dx) * -30, y: e.clientY };
            else drag.current = null;
          }}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onPointerLeave={letGo}
        >
          {sheets.map((s) => (
            <SheetView key={s.id} sheet={s} alone={sheets.length === 1} onLaid={() => redo.current()} onDone={done} onIn={s.id === 0 ? () => requestAnimationFrame(() => requestAnimationFrame(arrived)) : undefined} />
          ))}
        </div>
        <div ref={her} className="cl-her" data-under={cut ? undefined : ""} aria-hidden="true">
          <div ref={herIn} className="cl-her__in" style={{ aspectRatio: `1 / ${piece.her.ar}` }}>
            {/* A new colour is a new photo: the old one must not stand there until it has come. */}
            {awake && piece.her.mini && <img key={piece.her.mini} className="cl-her__mini" data-off={come === (table ? piece.her.on : piece.her.duo) || undefined} src={piece.her.mini} alt="" draggable={false} />}
            {awake && !table && <Pic key={piece.her.duo} src={piece.her.duo} onIn={() => setCome(piece.her.duo)} />}
            <span ref={herOn} className="cl-her__on">
              {awake && <Pic key={piece.her.on} src={piece.her.on} onIn={() => table && setCome(piece.her.on)} />}
            </span>
          </div>
          {cut && !table && (
            <span ref={faceBox} className="cl-facets" data-skin={piece.jewel!.door.skin ? "" : undefined} style={{ aspectRatio: `1 / ${piece.jewel!.ar}` }}>
              {awake && <img src={face} alt="" draggable={false} style={(([l, t, r, b]) => ({ left: `${l * 100}%`, top: `${t * 100}%`, width: `${(r - l) * 100}%`, height: `${(b - t) * 100}%` }))(piece.jewel!.door.box!)} />}
            </span>
          )}
        </div>
        <canvas ref={glass} className="cl-gem" aria-hidden="true" />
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
