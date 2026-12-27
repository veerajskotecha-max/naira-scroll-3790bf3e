import { forwardRef, useImperativeHandle, useRef, useState, type CSSProperties } from "react";
import { Cut, Pic, Ruler, useDrawn } from "./bits";
import { calm, clamp } from "./film";
import { standOf } from "./Jewel";
import type { Piece } from "./types";

export type SlidesHandle = {
  /** The piece in its real size comes in. */
  real: () => void;
};
const SOFT = "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)";
const LARGE = 2.1; // so many times its real size it is when it begins to come in

/** She wears it: her photograph fills its room, with the piece as near to the middle of it as it can be. */
export const Worn = ({ piece }: { piece: Piece }) => (
  <span className="ca-worn" style={{ "--ar": piece.her.tall ?? piece.her.ar, "--fx": piece.her.fx, "--fy": piece.her.fy } as CSSProperties}>
    <Pic key={piece.her.near} src={piece.her.near} />
  </span>
);

/*
  The first screen of a piece: its close-up, a little of her beside it, and
  last the whole of it in its real size, on a ruler. In the strip of her that is
  in sight the piece itself is seen; her photograph slides into place with the
  thumb. The ruler's comes in large and is
  as small as it really is when it stands: the thumb that swipes shrinks it.
  Where its size cannot be read off a photo (a ring, a necklace) it is simply
  the whole of it. In another colour the old photo stays until the new one can
  be drawn. A tap opens the photograph that is there.
*/
const Slides = forwardRef<SlidesHandle, { piece: Piece; onTap: (of: "close" | "worn" | "whole") => void; onAll: () => void; /** The first photo is there. */ onIn: () => void }>(({ piece: next, onTap, onAll, onIn }, ref) => {
  const piece = useDrawn(next, next.jewel!.src);
  const sized = !!piece.real?.cm;
  /* Its first photo shows all of it already: there is only its size to add. */
  const whole = !!piece.jewel!.whole;
  const last = sized || !whole || !!piece.turned;
  const worn = !!piece.her.near;
  const words = [
    piece.turned && !sized ? "From the front" : whole ? "The whole piece" : "Close up",
    ...(worn ? ["On her"] : []),
    ...(last ? [piece.turned && !sized ? "From the side" : sized ? "Real size" : piece.whole.run || piece.whole.part ? "Further away" : "The whole piece"] : []),
  ];
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [there, setThere] = useState(false);
  const go = (n: number) => rail.current!.scrollTo({ left: (rail.current!.children[n] as HTMLElement).offsetLeft, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  useImperativeHandle(ref, () => ({ real: () => last && go(words.length - 1) }));
  const close = piece.jewel!;
  const lay = (el: HTMLElement) => {
    const from = [...el.children].map((c) => (c as HTMLElement).offsetLeft);
    setAt(from.reduce((best, x, i) => (Math.abs(x - el.scrollLeft) < Math.abs(from[best] - el.scrollLeft) ? i : best), 0));
    const her = el.querySelector<HTMLElement>("[data-of=worn]");
    if (her) her.style.setProperty("--in", clamp(el.scrollLeft / Math.max(1, her.offsetLeft)).toFixed(3));
    if (calm()) return;
    const edge = el.querySelector<HTMLElement>("li > i");
    if (edge) edge.style.opacity = clamp((el.scrollLeft / Math.max(1, el.clientWidth)) * 5).toFixed(2);
    const [thing, marks] = el.querySelectorAll<HTMLElement>(".ca-ruler > div, .ca-ruler > ol");
    if (!marks) return;
    const n = from.length - 1;
    const k = clamp((el.scrollLeft - from[n - 1]) / Math.max(1, from[n] - from[n - 1]));
    thing.style.transform = k > 0.999 ? "" : `scale(${(1 + (LARGE - 1) * (1 - k)).toFixed(3)})`;
    marks.style.opacity = k > 0.999 ? "" : (k * k).toFixed(3);
  };
  return (
    <div className="ca-jewel" data-in={there || undefined} style={standOf(piece)}>
      <ul ref={rail} className="ca-slides" data-her={worn || undefined} onScroll={(e) => lay(e.currentTarget)}>
        <li data-of="close" data-run={piece.whole.run} data-wide={(close.stand.w[0] >= 1 && !close.stand.level) || undefined}>
          <button type="button" onClick={() => onTap(whole ? "whole" : "close")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(0)} aria-label={`${piece.name}${whole ? "" : ", close up"}. Open the photographs`}>
            <Pic
              key={close.src}
              src={close.src}
              fetchPriority="high"
              style={{ aspectRatio: `1 / ${close.ar}`, ...(close.fit && { scale: `${close.fit[0]}`, transformOrigin: `${close.fit[1] * 100}% ${close.fit[2] * 100}%` }), ...(close.soft && { WebkitMaskImage: SOFT, maskImage: SOFT }) }}
              onIn={() => {
                setThere(true);
                onIn();
              }}
            />
          </button>
          {!worn && <i aria-hidden="true" />}
        </li>
        {worn && (
          <li data-of="worn">
            <button type="button" onClick={() => (at === 0 ? go(1) : onTap("worn"))} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(1)} aria-label={`${piece.name}, worn. Open the photographs`}>
              {there && <Worn piece={piece} />}
            </button>
          </li>
        )}
        {last && <li data-of="real" data-run={piece.whole.run}>
          {there && (
            sized ? (
              <div>
                <Ruler piece={piece} />
              </div>
            ) : (
              <Cut piece={piece.turned ? { ...piece, small: undefined, whole: piece.turned.whole } : piece} />
            )
          )}
          <button type="button" onClick={() => onTap("whole")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(words.length - 1)} aria-label={`${piece.name} ${sized ? `in its real size, ${piece.fits ?? piece.size ?? ""}` : piece.turned ? `in ${piece.turned.say.toLowerCase()}, from the side` : "as a whole"}. Open the photographs`} />
        </li>}
      </ul>
      <div className="ca-slides__at">
        {words.length > 1 &&
          words.map((say, n) => (
            <button key={say} type="button" onClick={() => go(n)} aria-current={n === at || undefined}>
              {say}
            </button>
          ))}
        {(piece.photos?.length ?? 0) > words.length && (
          <button type="button" className="ca-slides__all" onClick={onAll} aria-label={`All ${piece.photos!.length} photographs`}>
            All {piece.photos!.length}
          </button>
        )}
      </div>
    </div>
  );
});
Slides.displayName = "Slides";

export default Slides;
