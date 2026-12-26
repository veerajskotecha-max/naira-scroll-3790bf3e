import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { Cut, Pic, Ruler, useDrawn } from "./bits";
import { calm, clamp } from "./film";
import { standOf } from "./Jewel";
import type { Piece } from "./types";

export type SlidesHandle = {
  /** The piece in its real size comes in. */
  real: () => void;
};
const LARGE = 2.1; // so many times its real size it is when it begins to come in

/*
  The first screen of a piece: its close-up, and next to it the whole of it in
  its real size, on a ruler. It comes in large and is as small as it really is
  when it stands: the thumb that swipes shrinks it. Where its size cannot be
  read off a photo (a ring, a necklace) it is simply the whole of it. In
  another colour the old photo stays until the new one can be drawn. A tap
  opens the photograph that is there.
*/
const Slides = forwardRef<SlidesHandle, { piece: Piece; onTap: (of: "close" | "whole") => void; /** The first photo is there. */ onIn: () => void }>(({ piece: next, onTap, onIn }, ref) => {
  const piece = useDrawn(next, next.jewel!.src);
  const sized = !!piece.real?.cm;
  /* Its first photo shows all of it already: there is only its size to add. */
  const whole = !!piece.jewel!.whole;
  const two = sized || !whole || !!piece.turned;
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [there, setThere] = useState(false);
  const go = (n: number) => rail.current!.scrollTo({ left: n * rail.current!.clientWidth, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  useImperativeHandle(ref, () => ({ real: () => two && go(1) }));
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
          <button type="button" onClick={() => onTap(whole ? "whole" : "close")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(0)} aria-label={`${piece.name}${whole ? "" : ", close up"}. Open the photographs`}>
            <Pic
              key={close.src}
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
        {two && <li data-of="real" data-run={piece.whole.run}>
          {there && (
            sized ? (
              <div>
                <Ruler piece={piece} />
              </div>
            ) : (
              <Cut piece={piece.turned ? { ...piece, small: undefined, whole: piece.turned.whole } : piece} />
            )
          )}
          <button type="button" onClick={() => onTap("whole")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(1)} aria-label={`${piece.name} ${sized ? `in its real size, ${piece.fits ?? piece.size ?? ""}` : piece.turned ? `in ${piece.turned.say.toLowerCase()}, from the side` : "as a whole"}. Open the photographs`} />
        </li>}
      </ul>
      <div className="ca-slides__at">
        {two && [piece.turned && !sized ? "From the front" : whole ? "The whole piece" : "Close up", piece.turned && !sized ? `From the side, in ${piece.turned.say.toLowerCase()}` : sized ? "Real size" : piece.whole.run || piece.whole.part ? "Further away" : "The whole piece"].map((say, n) => (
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
