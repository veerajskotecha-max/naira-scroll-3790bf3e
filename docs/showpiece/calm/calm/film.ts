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

/** Left, top, right, bottom, as shares of the photo. */
export type Box = [number, number, number, number];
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
export const stonesOf = (gaps: Shape[]): Box[] =>
  gaps.slice(1).map((line, i) => {
    const all = [...gaps[i].slice(1, -1), ...line.slice(1, -1)];
    const [xs, ys] = [all.map(([x]) => x), all.map(([, y]) => y)];
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
