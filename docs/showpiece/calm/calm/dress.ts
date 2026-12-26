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
/* How she may sit, best first: how far under her lips her wrist is (21 in the photos she was taken in), and whether the piece hangs lower than the necklace does or beside it. */
const MANNERS: [low: number, under: boolean][] = [
  [21, true],
  [19, true],
  [20, false],
  [18, false],
  [16, false],
  [15, false],
];
const FADE = 2.2; // how much of its sides fades where her photo is narrower than the box
const LEAN = [0, 8, -8, 14, -14]; // otherwise as she held it, or nearly
const OVER = 1.3; // so much of her ear is over the point where it is pierced
const NOSE = [2.1, 5.5]; // and so far over her lips her nose ends, and the bridge of it is reached: the picture never ends in between
const LOBE = 0.6; // it begins under her nose where so much of her ear is left over the point where it is pierced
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

/** Where the three stand in a box of W by H. Nothing when they do not go together there. `eye`: the camera stays where it is, so that only the piece that is changed moves. */
export const dress = (bust: Bust, ar: number, drop: Lobe, arm: Hand, W: number, H: number, eye?: Eye): Sitting | null => {
  const { face = 1 } = bust;
  const lobe = { ...drop, w: drop.w * face, low: drop.low * face, high: drop.high * face };
  const tall = bust.w * ar;
  const side = bust.side;
  /* One of her hands is in the photo: then the arm is the other one. */
  const flip = bust.hand ? !arm.left : side < 0;
  const low = Math.max(...bust.line.map(([, y]) => y));
  const [ex, ey] = bust.lobe;
  const over = ey - Math.max(lobe.at[1] * lobe.w * lobe.ar + 0.4, OVER);
  const nose = bust.lips[1] - NOSE[0];
  /* A stud sits on the lobe itself: all of it is in the picture, too. */
  const least = Math.max(LOBE, lobe.high + 0.15);
  if (eye && ey - eye.top < least) return null;
  const top = eye?.top ?? Math.max(0, over >= nose ? over : ey - nose >= least ? nose : Math.min(over, bust.lips[1] - NOSE[1]));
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
    const lowest = (jx: number, hid: number) => {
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
    return { rx, ry, line, edges, lowest };
  };
  const arms = new Map<number, ReturnType<typeof turned>>();

  const attempt = (turn: number, hid: number, [under, below]: (typeof MANNERS)[number], full: boolean) => {
    const it = arms.get(turn) ?? turned(turn);
    arms.set(turn, it);
    const { rx, ry, edges } = it;
    const from0 = Math.max(bust.lips[1] + under, below ? low + CLEAR + ry : 0);
    const far = H / (tall - top);
    /* Too far away already, before anything else is asked. */
    if (H / (from0 + ry + 0.6 - top) < (eye ? eye.s : full ? W / bust.w : far)) return;
    for (let across = bust.hand ? -7 : -3; across <= 9; across += 0.5) {
      const jx = bust.lips[0] + side * across;
      const jy = Math.max(from0, it.lowest(jx, hid));
      /* As close as it takes to see from her ear to under her wrist; never so far that her photo ends inside the box. */
      const l = Math.min(ex - half, jx - rx) - 0.3;
      const r = Math.max(ex + half, jx + rx) + 0.3;
      let s = Math.min(H / (jy + ry + 0.6 - top), W / Math.max(1, r - l));
      if (s < (eye ? eye.s - 0.01 : far)) continue;
      if (eye) s = eye.s;
      const wide = W / s;
      const narrow = wide > bust.w;
      if (narrow && (full || l < 0.4 || r > bust.w - 0.4)) continue;
      const [from, to] = narrow ? [FADE * 0.7, bust.w - FADE * 0.7] : [0, 0];
      const seenTo = top + (H + 2) / s;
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
  };
};

/** The style that puts a cut-out there. */
export const seated = ({ x, y, w, h, flip, turn = 0, about = [0, 0] }: Seat) => ({
  width: w,
  height: h,
  transformOrigin: `${about[0].toFixed(1)}px ${about[1].toFixed(1)}px`,
  /* Mirrored about its own middle first, then turned about the point, then moved. */
  transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${turn}deg)${flip ? ` translateX(${(w - 2 * about[0]).toFixed(1)}px) scaleX(-1)` : ""}`,
});
