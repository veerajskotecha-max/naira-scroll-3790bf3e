import { clamp } from "./film";
import type { Bust, Hand, Lobe, Place } from "./types";

/*
  Her in all three at once: the photo she wears the necklace on, the earring at
  her ear, the arm with the bracelet before her. Everything is measured in
  centimetres of her, so the three keep the sizes they have to one another.
*/

const CLEAR = 0.7; // the arm stays this far under the necklace
const ASIDE = [1, 0.5]; // and this far beside it; a little closer where there is not the room
const ACROSS = 4; // and how far to the side her ear is on
const FLAT = [-27, -34, -20, -41, -48, -12, -55]; // her other hand is at the necklace: then this arm lies flatter, folded under it, by so many degrees
/* How she may sit, best first: how far under her lips her wrist is (21 in the photos she was taken in), how much of the air over the words is kept, and whether the piece hangs lower than the necklace does or beside it. */
const MANNERS: [low: number, air: number, under: boolean][] = [
  [21, 1, true],
  [19, 1, true],
  [20, 1, false],
  [18, 1, false],
  [16, 1, false],
  [18, 0.4, false],
  [15, 0.4, false],
  [21, 0, true],
  [15, 0, false],
];
const FADE = 2.2; // how much of its sides fades where her photo is narrower than the box
const LEAN = [0, 8, -8, 14, -14]; // otherwise as she held it, or nearly
const OVER = 1.3; // so much of her ear is over the point where it is pierced
const RAD = Math.PI / 180;

/** A cut-out on the screen: its left top corner, its width and height; mirrored or not; and turned about a point of it, in degrees. */
export type Seat = { x: number; y: number; w: number; h: number; flip: boolean; turn?: number; about?: [number, number] };
export type Sitting = {
  /** Dots to a centimetre. */
  s: number;
  /** Where the camera stands: how close, and what is at the left and the upper edge of the box. */
  eye: Eye;
  /** Her photo is narrower than the box: from here to here it is, and its sides fade into the ground. */
  sides?: [number, number];
  her: Seat;
  ear: Seat;
  hand: Seat;
  /** The middle of each piece. */
  at: Record<Place, [number, number]>;
  /** The outline of the arm; what the necklace covers, at so many places across; how far to both sides the pieces reach, the lowest point of the one on her hand, and the edge of her chin. */
  arm: [number, number][];
  over: [number, number, number][];
  reach: [number, number];
  low: number;
  chin: number;
  /** How far down all of her is there: under it the photo of her arm ends. */
  whole: number;
  /** Her necklace is as light as the lettering. */
  white?: boolean;
};
type Eye = { s: number; x0: number; top: number };

/** How high the arm reaches at a point across, and `undefined` where it is not. */
const topAt = (line: Hand["line"], x: number) => {
  let top: number | undefined;
  for (let i = 0; i < line.length; i++) {
    const [ax, ay] = line[i];
    const [bx, by] = line[(i + 1) % line.length];
    if (ax === bx || ax > x === bx > x) continue;
    const y = ay + ((x - ax) * (by - ay)) / (bx - ax);
    if (top === undefined || y < top) top = y;
  }
  return top;
};

type Best = { s: number; x0: number; jx: number; jy: number; turn: number; worth: number };

/** Where the three stand in a box, of which the lowest `foot` belongs to something else, with `air` over it that no piece is in. Nothing when they do not go together there. `eye`: the camera stays where it is, so that only the piece that is changed moves. */
export const dress = (bust: Bust, ar: number, lobe: Lobe, arm: Hand, W: number, H: number, foot: number, air = 0, eye?: Eye): Sitting | null => {
  const tall = bust.w * ar;
  const side = bust.side;
  /* One of her hands is in the photo: then the arm is the other one. */
  const flip = bust.hand ? !arm.left : side < 0;
  const low = Math.max(...bust.line.map(([, y]) => y));
  const [ex, ey] = bust.lobe;
  const top = eye?.top ?? Math.max(0, ey - Math.max(lobe.at[1] * lobe.w * lobe.ar + 0.4, OVER));
  const half = Math.max(lobe.at[0], 1 - lobe.at[0]) * lobe.w * 0.7;
  /* Where the necklace goes behind her neck, on the arm's side, her hand may cover it. */
  const chain = side > 0 ? bust.line : [...bust.line].reverse();
  let best: Best | null = null;
  let beside = ASIDE[0];

  /* The arm turned so far: how far the piece reaches from its middle, the outline, the edges of it where only the photo ends, and how high it may come at each place across so that it covers nothing of the necklace. */
  const turned = (turn: number) => {
    const [c, d] = [Math.cos(turn * RAD), Math.sin(turn * RAD)];
    const [u, v] = [flip ? -arm.r[0] : arm.r[0], arm.r[1]];
    /* A bracelet lies across her wrist, from the left top to the right bottom of its own photo; a ring is about as wide as it is high. */
    const [rx, ry] = arm.short ? [Math.hypot(u * c, v * d), Math.hypot(u * d, v * c)] : [Math.abs(c * u - d * v) + 0.3, Math.abs(d * u + c * v) + 0.3];
    const line = arm.line.map(([x, y, cut]) => {
      const t = flip ? -x : x;
      return [c * t - d * y, d * t + c * y, cut] as [number, number, number];
    });
    const edges = line.flatMap(([ax, ay, cut], i) => {
      const [bx, by, too] = line[(i + 1) % line.length];
      return cut && too ? [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [ax + (bx - ax) * t, ay + (by - ay) * t]) : [];
    });
    /* The upper edge of the arm, at every tenth of a centimetre. */
    const across = line.map(([x]) => x);
    const from = Math.min(...across);
    const tops = Array.from({ length: Math.ceil((Math.max(...across) - from) * 10) }, (_, i) => topAt(line, from + i / 10));
    const under = new Map<number, number>();
    const least = (jx: number, hid: number) => {
      const key = jx * 10 + hid / 10;
      let y = under.get(key);
      if (y === undefined) {
        y = -Infinity;
        for (let i = 0; i < chain.length - hid; i++) {
          for (const aside of [-beside, 0, beside]) {
            const at = tops[Math.round((chain[i][0] + aside - jx - from) * 10)];
            if (at !== undefined) y = Math.max(y, chain[i][1] + (aside ? 0 : CLEAR) - at);
          }
        }
        under.set(key, y);
      }
      return y;
    };
    return { rx, ry, line, edges, least };
  };
  const arms = new Map<number, ReturnType<typeof turned>>();

  const attempt = (turn: number, hid: number, [under, kept, below]: (typeof MANNERS)[number], full: boolean) => {
    const it = arms.get(turn) ?? turned(turn);
    arms.set(turn, it);
    const { rx, ry, edges } = it;
    const high = H - foot - air * kept;
    const from0 = Math.max(bust.lips[1] + under, below ? low + CLEAR + ry : 0);
    const far = (H - foot) / (tall - top);
    /* Too far away already, before anything else is asked. */
    if (high / (from0 + ry + 0.6 - top) < (eye ? eye.s : full ? W / bust.w : far)) return;
    for (let across = bust.hand ? -7 : -3; across <= 9; across += 0.5) {
      const jx = bust.lips[0] + side * across;
      const jy = Math.max(from0, it.least(jx, hid));
      /* As close as it takes to see from her ear to under her wrist; never so far that her photo ends inside the box. */
      const l = Math.min(ex - half, jx - rx) - 0.3;
      const r = Math.max(ex + half, jx + rx) + 0.3;
      let s = Math.min(high / (jy + ry + 0.6 - top), W / Math.max(1, r - l));
      if (s < (eye ? eye.s - 0.01 : far)) continue;
      if (eye) s = eye.s;
      const wide = W / s;
      const narrow = wide > bust.w;
      if (narrow && (full || l < 0.4 || r > bust.w - 0.4)) continue;
      const [from, to] = narrow ? [FADE * 0.7, bust.w - FADE * 0.7] : [0, 0];
      const seenTo = top + (H - foot + 2) / s;
      for (let k = 0; k <= (narrow || eye ? 0 : 12); k++) {
        const x0 = eye ? eye.x0 : narrow ? (bust.w - wide) / 2 : ((bust.w - wide) * k) / 12;
        if (l < x0 || r > x0 + wide) continue;
        /* The necklace near the middle and all of it in sight, the wrist where it was, and as close as can be. */
        const mid = (bust.line[bust.line.length >> 1][0] - x0) / wide - 0.5;
        const worth = s / 20 - Math.abs(across - ACROSS) * 0.02 - Math.abs(mid) * 0.5 - hid * 0.05;
        if (best && worth <= best.worth) continue;
        /* No edge of the arm's own photo may be seen. */
        const [x1, x2] = narrow ? [from, to] : [x0 + 0.05, x0 + wide - 0.05];
        if (edges.some(([x, y]) => jx + x > x1 && jx + x < x2 && jy + y > top && jy + y < seenTo)) continue;
        best = { s, x0, jx, jy, turn, worth };
      }
    }
  };
  for (const [full, room] of [[true, 0], [true, 1], [false, 1]] as const) {
    if (best) break;
    if (beside !== ASIDE[room]) arms.clear();
    beside = ASIDE[room];
    for (const manner of MANNERS)
      for (const turn of bust.hand && !arm.left && !arm.short ? FLAT : LEAN) if (!best) for (let hid = 0; hid <= (bust.hand ? 0 : 3); hid++) attempt(turn, hid, manner, full);
  }
  if (!best) return null;

  const { s, x0, jx, jy, turn } = best as Best;
  const { rx, ry, line, edges } = arms.get(turn)!;
  const ends = edges.filter(([x]) => jx + x > x0 && jx + x < x0 + W / s).map(([, y]) => jy + y).filter((y) => y > jy);
  const px = (x: number) => (x - x0) * s;
  const py = (y: number) => (y - top) * s;
  const mirrored = lobe.side !== bust.side;
  const [ew, eh] = [lobe.w * s, lobe.w * lobe.ar * s];
  const [aw, ah] = [arm.w * s, arm.w * arm.ar * s];
  const [ax, ay] = [(flip ? 1 - arm.at[0] : arm.at[0]) * aw, arm.at[1] * ah];
  return {
    s,
    eye: { s, x0, top },
    sides: bust.w * s < W ? [px(0), px(bust.w)] : undefined,
    her: { x: px(0), y: py(0), w: bust.w * s, h: tall * s, flip: false },
    ear: { x: px(ex) - (mirrored ? 1 - lobe.at[0] : lobe.at[0]) * ew, y: py(ey) - lobe.at[1] * eh, w: ew, h: eh, flip: mirrored },
    hand: { x: px(jx) - ax, y: py(jy) - ay, w: aw, h: ah, flip, turn, about: [ax, ay] },
    at: { ear: [px(ex), py(ey + lobe.low * 0.45)], neck: [px(bust.line.find(([, y]) => y === low)![0]), py(low - 0.8)], hand: [px(jx), py(jy)] },
    arm: line.map(([x, y]) => [px(jx + x), py(jy + y)]),
    over: (bust.band ?? []).map(([x, a, b]) => [px(x), py(a), py(b)]),
    reach: [px(Math.min(ex - half, jx - rx)), px(Math.max(ex + half, jx + rx))],
    low: py(jy + ry),
    chin: py(bust.lips[1] + 5.2),
    whole: py(Math.min(tall, ...ends)) - 2,
    white: bust.pale,
  };
};

/** A name on the poster: how large, and how far its top is from the top of the screen. `front`: it stands on the edge of her photo or under it, before everything; the others stand behind what she wears. */
export type Named = { text: string; size: number; y: number; front: boolean };
/** The poster: how much larger she is on it, how far from its top she begins, where her photo ends, and the three names one under the other, each as wide as the screen. */
export type Poster = { k: number; down: number; edge: number; lines: Named[] };
const CAP = 0.698; // the serif's capitals, in ems
const EDGE = 14;
const GAP = 14;
const STEP = 4;
const ON = 0.44; // so much of the name on the edge stands on her photo
const LARGE = [0.43, 0.4, 0.37, 0.34, 0.31, 0.28, 0.25, 0.22, 0.19]; // how large a name may be, in widths of the screen
/** Where a shape begins and ends along the line at a height, from the left: in, out, in, out. */
const along = (shape: [number, number][], y: number) =>
  shape
    .flatMap(([ax, ay], i) => {
      const [bx, by] = shape[(i + 1) % shape.length];
      return ay > y !== by > y ? [ax + ((y - ay) * (bx - ax)) / (by - ay)] : [];
    })
    .sort((a, b) => a - b);
/*
  Her photo ends in one clean line, and the name of the last piece stands
  across it, half on her and half on the colour. The names over it stand on
  her skin, behind her arm and her necklace, and are read all the same: where
  a wide necklace would cover the second one, that one goes down to the edge,
  and the last under it.
*/
/** Where the names stand on a screen of W by H. Nothing where there is no room for them. */
export const posterOf = (sit: Sitting, words: [text: string, wide: number][], W: number, H: number): Poster | null => {
  if (sit.sides) return null;
  const low = sit.whole;
  const [l, r] = sit.reach;
  const k = clamp(Math.min((W / 2 - 6) / Math.max(1, W / 2 - l), (W / 2 - 6) / Math.max(1, r - W / 2)), 1, 1.14);
  const to = H - 58;
  const across = (x: number) => W / 2 + (x - W / 2) * k;
  const arm = sit.arm.map(([x, y]) => [across(x), y * k] as [number, number]);
  /* Letters are not read against pearls either. */
  const room = sit.white ? 9 : 0;
  const over = sit.over.map(([x, a, b]) => [across(x), a * k - room, b * k + room]);
  /* What stands before the names, in squares of STEP, added up from the left top. */
  const cols = Math.ceil(W / STEP);
  const rows = Math.ceil((low * k) / STEP);
  const sum = new Float32Array((cols + 1) * (rows + 1));
  for (let j = 0; j < rows; j++) {
    const y = (j + 0.5) * STEP;
    const cut = along(arm, y);
    let line = 0;
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * STEP;
      let hid = cut.some((c, n) => n % 2 === 0 && x > c && x < (cut[n + 1] ?? W));
      if (!hid) {
        const n = over.findIndex(([at]) => at > x);
        hid = n > 0 && over[n][0] - over[n - 1][0] < 30 && y > Math.min(over[n][1], over[n - 1][1]) && y < Math.max(over[n][2], over[n - 1][2]);
      }
      line += hid ? 1 : 0;
      sum[(j + 1) * (cols + 1) + i + 1] = sum[j * (cols + 1) + i + 1] + line;
    }
  }
  const at = (x: number, y: number) => sum[clamp(Math.round(y / STEP), 0, rows) * (cols + 1) + clamp(Math.round(x / STEP), 0, cols)];
  const hides = (x: number, y: number, w: number, h: number) => ((at(x + w, y + h) - at(x, y + h) - at(x + w, y) + at(x, y)) * STEP * STEP) / (w * h);
  let best: (Poster & { worth: number }) | null = null;
  for (const skin of [2, 1])
    for (const large of LARGE) {
      const size = words.map(([, wide]) => Math.min((W - EDGE * 2) / wide, W * large));
      const cap = size.map((s) => s * CAP);
      /* From below: the names at her photo's end. */
      const tops: number[] = [];
      let y = to;
      for (let i = 2; i >= skin; i--) {
        tops[i] = y -= cap[i];
        y -= GAP;
      }
      /* As much more of her face as there is, and as there is room for; the piece on her hand stays clear of the name. */
      const down = Math.min(Math.max(0, -sit.her.y * k - 1), tops[skin] - 10 - sit.low * k);
      if (down < 0) continue;
      const edge = Math.min(tops[skin] + cap[skin] * ON, down + low * k);
      /* And those on her skin, where the least of them is hidden. A letter may go a third behind something, not more. */
      const cost = (i: number, top: number) => {
        const n = words[i][0].replace(/\W/g, "").length;
        const one = (words[i][1] * size[i]) / n;
        return Array.from({ length: n }, (_, c) => Math.max(0, hides(EDGE + c * one, top - down, one, cap[i]) - 0.24) ** 2 * 4).reduce((a, b) => a + b, 0);
      };
      const from = down + sit.chin * k;
      const till = tops[skin] - GAP;
      let found: [number, number[]] = [Infinity, []];
      for (let a = from; a + cap[0] <= till; a += STEP) {
        const one = cost(0, a);
        if (skin === 1) {
          const worth = one + (till - a - cap[0]) * 0.0002;
          if (worth < found[0]) found = [worth, [a]];
          continue;
        }
        for (let b = a + cap[0] + GAP; b + cap[1] <= till; b += STEP) {
          const worth = one + cost(1, b) + (b - a - cap[0] - GAP) * 0.0012;
          if (worth < found[0]) found = [worth, [a, b]];
        }
      }
      if (found[0] === Infinity) continue;
      const worth = found[0] + (LARGE[0] - large) * 1.2 + (skin === 1 ? 0.1 : 0);
      if (best && worth >= best.worth) continue;
      best = { worth, k, down, edge, lines: words.map(([text], i) => ({ text, size: size[i], y: i < skin ? found[1][i] : tops[i], front: i >= skin })) };
    }
  return best;
};

/** The style that puts a cut-out there. */
export const seated = ({ x, y, w, h, flip, turn = 0, about = [0, 0] }: Seat) => ({
  width: w,
  height: h,
  transformOrigin: `${about[0].toFixed(1)}px ${about[1].toFixed(1)}px`,
  /* Mirrored about its own middle first, then turned about the point, then moved. */
  transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${turn}deg)${flip ? ` translateX(${(w - 2 * about[0]).toFixed(1)}px) scaleX(-1)` : ""}`,
});
