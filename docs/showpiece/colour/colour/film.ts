import type { Door, Her, Jewel, Place, Shape } from "./types";

/*
  The geometry of the page: where everything stands on the screen at any point
  of the scroll. Pure functions, so it can be checked without a screen.
*/

/** How many screens of scroll the film takes: into the stone, her in full, into the triptych, and a moment to look. */
export const IN = 0.95;
export const STAY = 0.2;
export const FOLD = 0.44;
export const REST = 0.13;
export const FILM = IN + STAY + FOLD + REST;

export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const part = (s: number, from: number, to: number) => clamp((s - from) / (to - from));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Widths are mixed as ratios: a steady zoom looks steady. */
export const zoom = (a: number, b: number, t: number) => a * Math.pow(b / a, t);
export const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const out = (t: number) => 1 - Math.pow(1 - t, 3);
const RAD = Math.PI / 180;

/** Ivory or ink, whichever a field carries. */
export const IVORY = "#FBF3EC";
export const INK = "#1A1614";

/* ---- The close-up ---- */

/** A close-up on the screen: its width, the point of it that is held (as shares), where that stands, and how far it is turned. */
export type Pose = { w: number; ax: number; ay: number; x: number; y: number; turn: number };

/** The style that puts an element of width `base` in a pose. Its transform origin is its top left corner. */
export const poseOf = (p: Pose, ar: number, base: number) => {
  const c = Math.cos(p.turn * RAD);
  const s = Math.sin(p.turn * RAD);
  const [dx, dy] = [p.ax * p.w, p.ay * p.w * ar];
  return `translate3d(${(p.x - (c * dx - s * dy)).toFixed(2)}px,${(p.y - (s * dx + c * dy)).toFixed(2)}px,0) rotate(${p.turn.toFixed(3)}deg) scale(${(p.w / base).toFixed(5)})`;
};

/** Where points of the photo fall on the screen. */
export const placed = (shape: Shape, p: Pose, ar: number): Shape => {
  const c = Math.cos(p.turn * RAD);
  const s = Math.sin(p.turn * RAD);
  return shape.map(([u, v]) => {
    const [dx, dy] = [(u - p.ax) * p.w, (v - p.ay) * p.w * ar];
    return [p.x + c * dx - s * dy, p.y + s * dx + c * dy];
  });
};

/** Word and jewel at rest, one group between the header and the controls. */
export type Rest = { size: number; base: number; pose: Pose };
export const restOf = (j: Jewel, W: number, top: number, foot: number, wide: number, lines: number, cap = 0.698) => {
  const room = foot - top;
  const high = (j.foot - j.top) * j.ar;
  const rows = lines + (lines - 1) * 0.18;
  /* From the highest point of the two to the lowest, and from there to the word's foot. */
  const lay = (size: number, w: number) => {
    const word = size * cap * rows;
    const sunk = j.sink !== undefined ? (j.sink * W * w) / (j.w * W) : (j.lap ?? 0.3) * size * cap;
    const base = Math.max(word, sunk);
    return { sunk, base, used: Math.max(base, base - sunk + high * w) };
  };
  /* The jewel gives way first, then the word. */
  let [size, w] = [wide, j.w * W];
  while (lay(size, w).used > room && w > j.least * W) w *= 0.985;
  while (lay(size, w).used > room && size > wide * 0.6) size *= 0.985;
  /* A phone held sideways has hardly any room: then it is as small as it must be, but never nothing. */
  const last = Math.max(60, Math.min(W * 0.7, (room / high) * 0.7));
  while (lay(size, w).used > room && w > last) w *= 0.985;
  const { sunk, base, used } = lay(size, w);
  /* A little above the middle, where the eye takes the middle to be. */
  const foot_ = top + Math.max(0, room - used) * 0.42 + base;
  return { size, base: foot_ - (j.up ?? 0) * size * cap, pose: { w, ax: j.fx, ay: j.top, x: j.x * W, y: foot_ - sunk, turn: j.tilt ?? 0 } } as Rest;
};

/* ---- The way in ---- */

const inside = (pts: Shape, x: number, y: number) => {
  let odd = false;
  for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[k];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd;
  }
  return odd;
};
const EDGE: Shape = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]];

/** The point of the way in to head for, and how wide the photo must be drawn there for the whole screen to be inside it. */
export const wayIn = (door: Door, ar: number, W: number, H: number, turn: number): { ax: number; ay: number; w: number } => {
  const shape = door.clear ?? door.clip;
  const xs = shape.map(([x]) => x);
  const ys = shape.map(([, y]) => y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const c = Math.cos(-turn * RAD);
  const s = Math.sin(-turn * RAD);
  const see = EDGE.map(([x, y]) => [(x * (W / 2 + 6)), (y * (H / 2 + 6))]).map(([x, y]) => [c * x - s * y, s * x + c * y]);
  const holds = (ax: number, ay: number, w: number) => see.every(([x, y]) => inside(shape, ax + x / w, ay + y / (w * ar)));
  let best = { ax: (x0 + x1) / 2, ay: (y0 + y1) / 2, w: Infinity };
  const N = 11;
  for (let i = 1; i < N; i++)
    for (let k = 1; k < N; k++) {
      const ax = mix(x0, x1, i / N);
      const ay = mix(y0, y1, k / N);
      if (!inside(shape, ax, ay)) continue;
      let lo = W;
      let hi = Math.min(best.w, W * 60);
      if (!holds(ax, ay, hi)) continue;
      while (hi / lo > 1.02) {
        const mid = Math.sqrt(lo * hi);
        if (holds(ax, ay, mid)) hi = mid;
        else lo = mid;
      }
      if (hi < best.w) best = { ax, ay, w: hi };
    }
  return best.w === Infinity ? { ...best, w: W * 40 } : best;
};

export const clipOf = (p: Shape) => `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

/* ---- The flood: an opening in the cut of a stone, growing from a point ---- */

const STEP: Shape = [[-0.62, -1.3], [0.62, -1.3], [1, -0.96], [1, 0.96], [0.62, 1.3], [-0.62, 1.3], [-1, 0.96], [-1, -0.96]];
/** The opening, `rx` across and `ry` down from its middle. */
export const cutPath = (x: number, y: number, rx: number, ry: number) => `polygon(${STEP.map(([u, v]) => `${(x + u * rx).toFixed(1)}px ${(y + v * ry).toFixed(1)}px`).join(",")})`;
export const cutAt = (x: number, y: number, r: number) => cutPath(x, y, r, r);
/** Its rim: the same cut with a smaller one, `wide` further in, taken out of it. */
export const rimAt = (x: number, y: number, r: number, wide: number) => {
  const at = (q: number) => STEP.map(([u, v]) => `${(x + u * q).toFixed(1)}px ${(y + v * q).toFixed(1)}px`);
  const [a, b] = [at(r), at(Math.max(0, r - wide))];
  return `polygon(evenodd,${[...a, a[0], ...b, b[0]].join(",")})`;
};
/** How large it must be for a box to lie inside it. */
export const cutOver = (x: number, y: number, w: number, h: number) => {
  const dx = Math.max(x, w - x);
  const dy = Math.max(y, h - y);
  /* The corner of the step cut: |u|/1 + (|v| - .96) * .38/.34 <= 1 */
  return Math.max(dx, dy / 1.3, (dx + dy * 1.1176) / 2.073) + 2;
};

/* ---- Stone after stone ---- */

/** A line across the piece, counted from one gap between its stones to the next. */
const lineAt = (gaps: Shape[], at: number): Shape => {
  const i = clamp(Math.floor(at), 0, gaps.length - 2);
  return gaps[i].map(([x, y], k) => [mix(x, gaps[i + 1][k][0], at - i), mix(y, gaps[i + 1][k][1], at - i)]);
};
/** All that lies between two such lines, as an opening in the photo's own box. */
export const stretch = (gaps: Shape[], from: number, till: number) =>
  till - from < 0.001 ? "polygon(0 0,0 0,0 0)" : `polygon(${[...lineAt(gaps, from), ...lineAt(gaps, till).reverse()].map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(",")})`;
/** And the rest of the photo. It goes on for `under` beneath the first, so no line shows where they meet; over the shadow the two only touch, or it would be there twice. */
export const beyond = (gaps: Shape[], from: number, till: number, under: number) => {
  if (till - from < 0.05) return "none";
  const side = (at: number, by: number) => {
    const line = lineAt(gaps, at);
    const [x, y] = line[7];
    return [...line.slice(0, 8).map(([u, v]) => [u + by, v]), [x + by, y + 0.006], [x, y + 0.006], line[8]];
  };
  const hole = [...side(from, under), ...side(till, -under).reverse()].map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`);
  return `polygon(evenodd,-50% -50%,150% -50%,150% 150%,-50% 150%,-50% -50%,${[...hole, hole[0]].join(",")},-50% -50%)`;
};
/** The box round every stone, left, top, right, bottom. */
export const stonesOf = (gaps: Shape[]): Box4[] =>
  gaps.slice(1).map((line, i) => {
    const all = [...gaps[i].slice(1, -1), ...line.slice(1, -1)];
    const [xs, ys] = [all.map(([x]) => x), all.map(([, y]) => y)];
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
type Box4 = [number, number, number, number];

/* ---- Her ---- */

export type Frame = { w: number; x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };

/** The foot of a strip belongs to its name and price: the jewel always ends above it. */
const LABEL = 62;
export const eyeLine = (place: Place) => (place === "neck" ? 0.34 : 0.42);

/** Her photo drawn up to `z` times as wide as its frame, the jewel at the middle and at `ty` of its height, the frame always covered as far down as anything of it is seen. */
export const framed = (p: Her, W: number, H: number, z = p.z, ty = 0.5, fit = 0.62, foot = H): Frame => {
  const w = Math.max(W, H / p.ar, Math.min(z * W, p.bh ? (fit * H) / p.bh : Infinity));
  const h = w * p.ar;
  return { w, x: clamp(W / 2 - p.fx * w, W - w, 0), y: clamp(H * ty - p.fy * h, foot - h, 0) };
};
export const inBand = (p: Her, place: Place, W: number, H: number): Frame => {
  const free = H - LABEL;
  const w = Math.max(W, H / p.ar, Math.min(p.z * W, p.bh ? Math.min(0.5 * H, 0.9 * free) / p.bh : Infinity));
  const h = w * p.ar;
  const mid = Math.min(eyeLine(place) * H, free - ((p.bh ?? 0) * w) / 2);
  return { w, x: clamp(W / 2 - p.fx * w, W - w, 0), y: clamp(mid - p.fy * h, H - h, 0) };
};

/** From one frame to another, holding the jewel on a straight line between its two places. */
export const between = (p: Her, a: Frame, b: Frame, t: number): Frame => {
  const w = zoom(a.w, b.w, t);
  const x = mix(a.x + p.fx * a.w, b.x + p.fx * b.w, t);
  const y = mix(a.y + p.fy * a.w * p.ar, b.y + p.fy * b.w * p.ar, t);
  return { w, x: x - p.fx * w, y: y - p.fy * w * p.ar };
};
/** Her in a stone: as large as it takes to fill it, what she wears at its middle. Once the stone is larger than the screen she fills the screen and grows no more, while the facets go on past. */
export const within = (p: Her, shape: Shape, W: number, H: number): Frame => {
  const xs = shape.map(([x]) => x);
  const ys = shape.map(([, y]) => y);
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  /* The smaller of the two, without a corner where the one takes over from the other. */
  const soft = (one: number, two: number) => Math.pow(one ** -4 + two ** -4, -0.25);
  const w = Math.max(soft(r - l, W), soft(b - t, H) / p.ar);
  const [x0, x1, y0, y1] = [Math.max(0, l), Math.min(W, r), Math.max(0, t), Math.min(H, b)];
  const hold = (at: number, size: number, from: number, to: number) => (size >= to - from ? clamp(at, to - size, from) : (from + to - size) / 2);
  return { w, x: hold((x0 + x1) / 2 - p.fx * w, w, x0, x1), y: hold((y0 + y1) / 2 - p.fy * w * p.ar, w * p.ar, y0, y1) };
};
/** A shape drawn larger or smaller about its middle. */
export const scaled = (shape: Shape, k: number): Shape => {
  const [x, y] = [0, 1].map((i) => shape.reduce((n, p) => n + p[i], 0) / shape.length);
  return shape.map(([a, b]) => [x + (a - x) * k, y + (b - y) * k]);
};
/** Her behind the window of a stone. While that is small she is as large as it takes to see what she wears from side to side. From there on she stands still, as whatever lies behind a window does, and it shows more and more of her. `t`: how far the camera is through. */
export const inWindow = (p: Her, shape: Shape, full: Frame, W: number, H: number, t: number): Frame => {
  const xs = shape.map(([x]) => x);
  const ys = shape.map(([, y]) => y);
  const [l, r, top, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [x0, y0, x1, y1] = p.gem.box;
  const fits = Math.min((r - l) / (x1 - x0), (b - top) / ((y1 - y0) * p.ar)) * 0.94;
  const w = Math.pow(fits ** -4 + full.w ** -4, -0.25);
  const k = inOut(t);
  const x = mix((l + r) / 2, full.x + p.fx * full.w, k) - p.fx * w;
  const y = mix((top + b) / 2, full.y + p.fy * full.w * p.ar, k) - p.fy * w * p.ar;
  return filling({ w, x, y }, p.ar, Math.max(0, l), Math.max(0, top), Math.min(W, r), Math.min(H, b));
};
/** The nearest frame that leaves no part of the screen bare. */
export const covering = (p: Frame, ar: number, W: number, H: number): Frame => {
  const w = Math.max(p.w, W, H / ar);
  const x = p.x - ((w - p.w) * (W / 2 - p.x)) / p.w;
  const y = p.y - ((w - p.w) * (H / 2 - p.y)) / p.w;
  return { w, x: clamp(x, W - w, 0), y: clamp(y, H - w * ar, 0) };
};
/** Slides a frame so that the photo fills a box of the screen (it must be large enough to). */
export const filling = (p: Frame, ar: number, x0: number, y0: number, x1: number, y1: number): Frame => {
  const w = Math.max(p.w, x1 - x0, (y1 - y0) / ar);
  return { w, x: clamp(p.x - (w - p.w) / 2, x1 - w, x0), y: clamp(p.y - ((w - p.w) * ar) / 2, y1 - w * ar, y0) };
};
export const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
