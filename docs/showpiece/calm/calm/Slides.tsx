import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { Pic, Ruler } from "./bits";
import { calm, clamp } from "./film";
import { standOf } from "./Jewel";
import type { Piece } from "./types";

export type SlidesHandle = {
  /** The piece in its real size comes in. */
  real: () => void;
};
const LARGE = 2.1; // so many times its real size it is when it begins to come in

/*
  The first screen of a piece that has one colour only: its close-up, and next
  to it the whole of it in its real size, on a ruler. It comes in large and is
  as small as it really is when it stands: the thumb that swipes shrinks it. A
  tap opens the photograph that is there.
*/
const Slides = forwardRef<SlidesHandle, { piece: Piece; onTap: (of: "close" | "whole") => void; /** The first photo is there. */ onIn: () => void }>(({ piece, onTap, onIn }, ref) => {
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [there, setThere] = useState(false);
  const go = (n: number) => rail.current!.scrollTo({ left: n * rail.current!.clientWidth, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  useImperativeHandle(ref, () => ({ real: () => go(1) }));
  const close = piece.jewel!;
  const lay = (el: HTMLElement) => {
    const k = clamp(el.scrollLeft / Math.max(1, el.clientWidth));
    setAt(Math.round(k));
    if (calm()) return;
    const [edge, thing, marks] = el.querySelectorAll<HTMLElement>("li > i, .ca-ruler > div, .ca-ruler > ol");
    if (!marks) return;
    edge.style.opacity = clamp(k * 5).toFixed(2);
    thing.style.transform = k > 0.999 ? "" : `scale(${(1 + (LARGE - 1) * (1 - k)).toFixed(3)})`;
    marks.style.opacity = k > 0.999 ? "" : (k * k).toFixed(3);
  };
  return (
    <div className="ca-jewel" data-in={there || undefined} style={standOf(piece)}>
      <ul ref={rail} className="ca-slides" onScroll={(e) => lay(e.currentTarget)}>
        <li data-of="close" data-run={piece.whole.run}>
          <button type="button" onClick={() => onTap("close")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(0)} aria-label={`${piece.name}, close up. Open the photographs`}>
            <Pic
              src={close.src}
              fetchPriority="high"
              style={{ aspectRatio: `1 / ${close.ar}` }}
              onIn={() => {
                setThere(true);
                onIn();
              }}
            />
          </button>
          <i aria-hidden="true" />
        </li>
        <li data-of="real" data-run={piece.whole.run}>
          {there && (
            <div>
              <Ruler piece={piece} />
            </div>
          )}
          <button type="button" onClick={() => onTap("whole")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(1)} aria-label={`${piece.name} in its real size, ${piece.fits}. Open the photographs`} />
        </li>
      </ul>
      <div className="ca-slides__at">
        {["Close up", "Real size"].map((say, n) => (
          <button key={say} type="button" onClick={() => go(n)} aria-current={n === at || undefined}>
            {say}
          </button>
        ))}
      </div>
    </div>
  );
});
Slides.displayName = "Slides";

export default Slides;
