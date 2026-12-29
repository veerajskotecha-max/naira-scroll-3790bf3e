import type { Shape } from "./types";

/*
  The arithmetic of the one thing that moves on the page: a thumb drawn along
  the piece turns its stones to the next colour, one after the other.
*/
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
/** Whoever asked their phone for less motion gets none here. */
export const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Whoever asked it to go easy on the data gets nothing fetched ahead. */
export const saving = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** Left, top, right, bottom, as shares of the photo. */
export type Box = [number, number, number, number];
/** An opening that lets nothing through. */
export const NONE = "polygon(0 0,0 0,0 0)";
/** All that lies between two of the gaps, as an opening in the photo's own box. It has the piece's own bend: above and below it goes along the ends of every gap on the way. */
export const stretch = (gaps: Shape[], from: number, till: number) => {
  if (till <= from) return NONE;
  const way = gaps.slice(from + 1, till);
  const round = [...gaps[from], ...way.map((l) => l[l.length - 1]), ...[...gaps[till]].reverse(), ...way.map((l) => l[0]).reverse()];
  return `polygon(${round.map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(",")})`;
};
/** The box round every stone, left, top, right, bottom. */
export const stonesOf = (gaps: Shape[]): Box[] =>
  gaps.slice(1).map((line, i) => {
    const all = [...gaps[i].slice(1, -1), ...line.slice(1, -1)];
    const [xs, ys] = [all.map(([x]) => x), all.map(([, y]) => y)];
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
