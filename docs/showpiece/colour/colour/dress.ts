import type { Bust, Hand, Lobe, Place } from "./types";

/*
  Her in all three at once: the photo she wears the necklace on, the earring at
  her ear, the arm with the bracelet before her. Everything is measured in
  centimetres of her, so the three keep the sizes they have to one another.
*/

const CLEAR = 0.7; // the arm stays this far from the necklace
const LOW = 21; // where her wrist is, under her lips, in the photos she was taken in
const ACROSS = 4; // and how far to the side her ear is on
const FLAT = [-27, -34, -20, -41, -48, -12, -55]; // her other hand is at the necklace: then this arm lies flatter, folded under it, by so many degrees
const FADE = 2.2; // how much of its sides fades where her photo is narrower than the box
const LEAN = [0, 8, -8, 14, -14]; // otherwise as she held it, or nearly
const RAD = Math.PI / 180;

/** A cut-out on the screen: its left top corner, its width and height; mirrored or not; and turned about a point of it, in degrees. */
export type Seat = { x: number; y: number; w: number; h: number; flip: boolean; turn?: number; about?: [number, number] };
export type Sitting = {
  /** Dots to a centimetre. */
  s: number;
  /** Her photo is narrower than the box: from here to here it is, and its sides fade into the ground. */
  sides?: [number, number];
  her: Seat;
  ear: Seat;
  hand: Seat;
  /** The middle of each piece. */
  at: Record<Place, [number, number]>;
};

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

/** Where the three stand in a box, of which the lowest `foot` belongs to something else. Nothing when they do not go together there. */
export const dress = (bust: Bust, ar: number, lobe: Lobe, arm: Hand, W: number, H: number, foot: number): Sitting | null => {
  const tall = bust.w * ar;
  const side = bust.side;
  /* One of her hands is in the photo: then the arm is the other one. */
  const flip = bust.hand ? !arm.left : side < 0;
  const low = Math.max(...bust.line.map(([, y]) => y));
  const [ex, ey] = bust.lobe;
  const top = Math.max(0, ey - lobe.at[1] * lobe.w * lobe.ar - 0.4);
  const half = Math.max(lobe.at[0], 1 - lobe.at[0]) * lobe.w * 0.7;
  /* Where the necklace goes behind her neck, on the arm's side, her hand may cover it. */
  const along = side > 0 ? bust.line : [...bust.line].reverse();
  let best: Best | null = null;

  const attempt = (turn: number, hid: number) => {
    const [c, d] = [Math.cos(turn * RAD), Math.sin(turn * RAD)];
    const line = arm.line.map(([x, y, cut]) => {
      const u = flip ? -x : x;
      return [c * u - d * y, d * u + c * y, cut] as [number, number, number];
    });
    const [rx, ry] = [Math.hypot(arm.r[0] * c, arm.r[1] * d), Math.hypot(arm.r[0] * d, arm.r[1] * c)];
    const seen = along.slice(0, along.length - hid);
    for (let across = bust.hand ? -7 : -3; across <= 9; across += 0.5) {
      const jx = bust.lips[0] + side * across;
      let jy = Math.max(bust.lips[1] + LOW, low + CLEAR + ry);
      for (const [nx, ny] of seen) {
        const at = topAt(line, nx - jx);
        if (at !== undefined) jy = Math.max(jy, ny + CLEAR - at);
      }
      /* As close as it takes to see from her ear to under her wrist; never so far that her photo ends inside the box. */
      const l = Math.min(ex - half, jx - rx) - 0.3;
      const r = Math.max(ex + half, jx + rx) + 0.3;
      const s = Math.min((H - foot) / (jy + ry + 0.6 - top), W / Math.max(1, r - l));
      if (s < (H - foot) / (tall - top)) continue;
      const wide = W / s;
      const narrow = wide > bust.w;
      if (narrow && (l < 0.4 || r > bust.w - 0.4)) continue;
      const [from, to] = narrow ? [FADE * 0.7, bust.w - FADE * 0.7] : [0, 0];
      for (let k = 0; k <= (narrow ? 0 : 12); k++) {
        const x0 = narrow ? (bust.w - wide) / 2 : ((bust.w - wide) * k) / 12;
        if (l < x0 || r > x0 + wide) continue;
        /* No edge of the arm's own photo may be seen. */
        const [x1, x2] = narrow ? [from, to] : [x0 + 0.05, x0 + wide - 0.05];
        const bare = line.some(([x, y, cut], i) => {
          const [bx, by, too] = line[(i + 1) % line.length];
          if (!cut || !too) return false;
          for (let t = 0; t <= 1; t += 0.1) {
            const [px, py] = [jx + x + (bx - x) * t, jy + y + (by - y) * t];
            if (px > x1 && px < x2 && py > top && py < top + (H - foot * 0.5) / s) return true;
          }
          return false;
        });
        if (bare) continue;
        /* The necklace near the middle and all of it in sight, the wrist where it was, and as close as can be. */
        const mid = (bust.line[bust.line.length >> 1][0] - x0) / wide - 0.5;
        const worth = s / 20 - Math.abs(across - ACROSS) * 0.02 - Math.abs(mid) * 0.5 - hid * 0.05;
        if (!best || worth > best.worth) best = { s, x0, jx, jy, turn, worth };
      }
    }
  };
  for (const turn of bust.hand && !arm.left && !arm.short ? FLAT : LEAN) if (!best) for (let hid = 0; hid <= (bust.hand ? 0 : 3); hid++) attempt(turn, hid);
  if (!best) return null;

  const { s, x0, jx, jy, turn } = best as Best;
  const px = (x: number) => (x - x0) * s;
  const py = (y: number) => (y - top) * s;
  const turned = lobe.side !== bust.side;
  const [ew, eh] = [lobe.w * s, lobe.w * lobe.ar * s];
  const [aw, ah] = [arm.w * s, arm.w * arm.ar * s];
  const [ax, ay] = [(flip ? 1 - arm.at[0] : arm.at[0]) * aw, arm.at[1] * ah];
  return {
    s,
    sides: bust.w * s < W ? [px(0), px(bust.w)] : undefined,
    her: { x: px(0), y: py(0), w: bust.w * s, h: tall * s, flip: false },
    ear: { x: px(ex) - (turned ? 1 - lobe.at[0] : lobe.at[0]) * ew, y: py(ey) - lobe.at[1] * eh, w: ew, h: eh, flip: turned },
    hand: { x: px(jx) - ax, y: py(jy) - ay, w: aw, h: ah, flip, turn, about: [ax, ay] },
    at: { ear: [px(ex), py(ey + lobe.low * 0.45)], neck: [px(bust.line.find(([, y]) => y === low)![0]), py(low)], hand: [px(jx), py(jy)] },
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
