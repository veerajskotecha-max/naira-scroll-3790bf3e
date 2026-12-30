import { forwardRef, useLayoutEffect, useRef, type ButtonHTMLAttributes } from "react";
import { Cut } from "./bits";
import { calm } from "./film";
import type { Piece } from "./types";

/*
  Into the bag. There is one way to buy on the page of a piece, the button that
  puts it into the bag, and once it is in there that is seen (the owner, 30 Dec
  2026: "Remove buy now from pdp, and let it add to bag always and show effect
  once added to bag"): the button says so behind a tick, the piece itself goes
  up into the bag in the header, and the bag takes it with a nod and counts it.
*/

/** The button that puts something into the bag. Once it is in there it says so for a moment. */
export const Adds = forwardRef<HTMLButtonElement, { say: string; /** It has just gone in. */ done?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>>(({ say, done, ...rest }, ref) => {
  /* What it said when it was tapped goes away; what it would say next comes after. */
  const said = useRef(say);
  if (!done) said.current = say;
  return (
    <button {...rest} ref={ref} type="button" className="ca-buy ca-buy--adds" data-done={done || undefined}>
      <span>{said.current}</span>
      {done && (
        <span aria-hidden="true">
          <svg viewBox="0 0 14 14" width="15" height="15">
            <path d="M1.5 7.4l3.6 3.6L12.6 3" />
          </svg>
          Added to bag
        </span>
      )}
    </button>
  );
});
Adds.displayName = "Adds";

/** So long a piece is on its way, and so much later the next one sets out, in milliseconds. */
export const WAY = 600;
export const AFTER = 90;
/** When the last of so many is in there. */
export const wayOf = (many: number) => (calm() ? 0 : WAY + (many - 1) * AFTER);

const SMALL = 22; // no wider than the bag in the header
/** The square card a piece sets out on, by its middle and its side: over its photograph, or over what was tapped. */
export type Out = { x: number; y: number; side: number };
const TAPPED = 96;
/** Where it sets out: from its photograph, where that is in sight, or else from the button. */
export const outOf = (button: Element, photo?: Element | null): Out => {
  const p = photo?.getBoundingClientRect();
  const middle = p && p.top + p.height / 2;
  if (p && middle! > 80 && p.bottom < window.innerHeight) return { x: p.left + p.width / 2, y: middle!, side: Math.min(p.width, p.height, 320) * 0.6 };
  const b = button.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top - TAPPED / 4, side: TAPPED };
};

/** The pieces on their way into the bag, one after the other. */
export const Flight = ({ pieces, from }: { pieces: Piece[]; from: Out }) => {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const head = document.querySelector(".ca-head");
    const bag = head?.querySelector(".ca-head__bag svg");
    if (!head || !bag || !box.current?.animate) return;
    /* The header may only be coming back: where it will stand. */
    const to = bag.getBoundingClientRect();
    const x = to.left + to.width / 2 - from.x;
    const y = to.top - head.getBoundingClientRect().top + to.height / 2 - from.y;
    [...box.current.children].forEach((way, i) => {
      const time = { duration: WAY, delay: i * AFTER, fill: "both" } as const;
      /* Up first, then over to the bag: a way with a bend. */
      way.animate([{ transform: "none" }, { transform: `translateX(${x}px)` }], { ...time, easing: "cubic-bezier(.5, 0, .5, 1)" });
      const it = way.firstElementChild as HTMLElement;
      it.animate([{ transform: "none" }, { transform: `translateY(${y}px) scale(${SMALL / from.side})` }], { ...time, easing: "cubic-bezier(.4, 0, .3, 1)" });
      it.animate([{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 1, offset: 0.84 }, { opacity: 0 }], time);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- it sets out once
  return (
    <div ref={box} className="ca-flight" aria-hidden="true" style={{ left: from.x - from.side / 2, top: from.y - from.side / 2, width: from.side, height: from.side }}>
      {pieces.map((p) => (
        <span key={p.handle}>
          <Cut piece={p} small />
        </span>
      ))}
    </div>
  );
};

/** The bag has it. */
export const nod = () => {
  if (calm()) return;
  document.querySelector(".ca-head__bag")?.animate?.([{ transform: "none" }, { transform: "scale(1.22)" }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.2, .8, .2, 1)" });
};
