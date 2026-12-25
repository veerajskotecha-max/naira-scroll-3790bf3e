import { useLayoutEffect, useRef, type RefObject } from "react";
import { calm, cutAt, cutOver, rimAt } from "./film";

/*
  The one way a colour comes in anywhere on the page: a cut stone opens where
  she touched, and grows until the screen is inside it. Its rim is glass, two
  rows of eight facets, each as light or dark as the way it faces, so it reads
  as a stone and not as a mask.
*/
export type From = { x: number; y: number; w: number; h: number };
const START = 15; // it is there with the first frame, the size of a real stone on the screen
const EASE = "cubic-bezier(.32,.28,.24,1)";

/* The eight ways a facet of the cut faces, from the top round to the top again, in degrees from its middle, and what the light does on it. */
const TURN = [25.5, 46.2, 133.8, 154.5, 205.5, 226.2, 313.8, 334.5];
const LIGHT = [0.34, 0.08, -0.16, -0.34, -0.24, -0.06, 0.2, 0.62, 0.34];
const facets = (x: number, y: number, way: 1 | -1) => {
  const tone = (l: number) => (l > 0 ? `rgb(255 250 242 / ${l.toFixed(2)})` : `rgb(10 6 8 / ${(-l * 0.9).toFixed(2)})`);
  return `conic-gradient(from 0deg at ${x.toFixed(1)}px ${y.toFixed(1)}px,${LIGHT.map((l, i) => `${tone(l * way)} ${i ? TURN[i - 1] : 0}deg ${i < 8 ? TURN[i] : 360}deg`).join(",")})`;
};

/** Uncovers an element from a spot on it. Answers with the run, which ends when the whole of it is there. `on`: where the rim is drawn, when the element itself is larger than the screen. */
export const flood = (el: HTMLElement, { x, y, w, h }: From, ms = 520, wide = 46, on = el): Animation => {
  const full = cutOver(x, y, w, h);
  const end = full + wide;
  const run = el.animate([{ clipPath: cutAt(x, y, Math.min(START, full * 0.3)) }, { clipPath: cutAt(x, y, end) }], { duration: ms, easing: EASE });
  const rims = ([[1, 0, 0.36], [-1, 0.36, 1]] as const).map(([way, from, to]) => {
    const rim = document.createElement("span");
    rim.className = "cl-rim";
    rim.style.background = facets(x, y, way);
    on.append(rim);
    const at = (r: number, k: number) => rimAt(x, y, r - wide * from * k, wide * (to - from) * k);
    rim.animate([{ clipPath: at(START, 0.24) }, { clipPath: at(end, 1) }], { duration: ms, easing: EASE, fill: "both" });
    return rim;
  });
  const clear = () => rims.forEach((r) => r.remove());
  run.finished.then(clear, clear);
  return run;
};

/** Keeps an element shut or open, and floods it from the one to the other. A tap in the middle of it turns it round where it is. */
export const useFlood = (el: RefObject<HTMLElement>, open: boolean, from: From) => {
  const was = useRef<boolean | null>(null);
  const run = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const box = el.current;
    if (!box) return;
    const { x, y, w, h } = from;
    const [shut, wide] = [cutAt(x, y, 0), cutAt(x, y, cutOver(x, y, w, h))];
    const first = was.current === null || was.current === open;
    was.current = open;
    if (first || calm()) {
      if (!run.current || run.current.playState !== "running") box.style.clipPath = open ? "none" : shut;
      return;
    }
    const half = run.current?.playState === "running" ? getComputedStyle(box).clipPath : null;
    run.current?.cancel();
    box.style.clipPath = open ? "none" : shut;
    run.current = open && !half ? flood(box, from, 620, 30) : box.animate([{ clipPath: half ?? (open ? shut : wide) }, { clipPath: open ? wide : shut }], { duration: open ? 420 : 300, easing: "cubic-bezier(.4,0,.2,1)" });
  }, [open, from.x, from.y, from.w, from.h]); // eslint-disable-line react-hooks/exhaustive-deps
};
