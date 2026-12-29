import { useRef, useState, type CSSProperties } from "react";
import { andRecoloured, Cut, inOther, Pic, Recoloured, Ruler, useDrawn } from "./bits";
import { calm, clamp } from "./film";
import { standOf } from "./Jewel";
import type { Piece } from "./types";

const SOFT = "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)";
const LARGE = 2.1; // so many times its real size it is when it begins to come in

/** She wears it: her photograph fills its room, with the piece as near to the middle of it as it can be. */
export const Worn = ({ piece, small, onIn }: { piece: Piece; /** In a little window. */ small?: boolean; onIn?: () => void }) => (
  <span className="ca-worn" style={{ "--ar": piece.her.tall ?? piece.her.ar, "--fx": piece.her.fx, "--fy": piece.her.fy } as CSSProperties}>
    <Pic key={piece.her.near} src={(small && piece.her.peek) || piece.her.near} fetchPriority={small ? "high" : undefined} onIn={onIn} />
  </span>
);

/*
  The first screen of a piece: its close-up with a little of her beside it, the
  whole of it on a ruler, and its other photographs. Not a word is said to them;
  small lines show how many there are and which one is there. In the strip of
  her that is in sight the piece itself is seen; her photograph slides into
  place with the thumb. The ruler's comes in large and is as small as it really
  is when it stands: the thumb that swipes shrinks it. All of it is in sight
  there on every screen: one that is higher or wider than its room stands a
  little smaller, with its ruler. Where its size cannot be read off a photo (a
  ring, a necklace) it is simply the whole of it. In another colour the old
  photo stays until the new one can be drawn. A tap opens the photograph that
  is there.
*/
const Slides = ({ piece: next, colour, onTap, onOpen, onIn }: {
  piece: Piece;
  /** The colour or metal she has chosen. */
  colour?: string;
  onTap: (of: "close" | "worn" | "whole") => void;
  /** This one of its photographs. */
  onOpen: (n: number) => void;
  /** The first photo is there. */
  onIn: () => void;
}) => {
  const piece = useDrawn(next, next.jewel!.src);
  /* One that has only a part of it on the ruler is shown whole here. */
  const sized = !!piece.real?.cm && !piece.real.of;
  /* Its first photo shows all of it already: there is only its size to add. */
  const whole = !!piece.jewel!.whole;
  const last = sized || !whole || !!piece.turned;
  const photo = !!piece.jewel!.photo;
  /* What stands on the ruler, or as a whole. */
  const large = (!sized && piece.turned?.whole.src) || piece.whole.src;
  const worn = !!piece.her.near && !photo;
  /* Another view, she wears it once more, how it arrives. */
  const more = (piece.photos ?? []).flatMap((p, n) => (p.of === "more" && !inOther(piece, colour, p.say) ? [{ ...p, n }] : []));
  const names = [photo ? "She wears it" : whole ? "The whole piece" : "Close up", ...(worn ? ["She wears it"] : []), ...(last ? [sized ? "On a ruler" : "The whole piece"] : []), ...more.map((p) => p.say)];
  const real = names.length - more.length - 1;
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [there, setThere] = useState(false);
  const go = (n: number) => rail.current!.scrollTo({ left: (rail.current!.children[n] as HTMLElement).offsetLeft, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  const close = piece.jewel!;
  const arrived = () => {
    setThere(true);
    onIn();
  };
  const lay = (el: HTMLElement) => {
    const from = [...el.children].map((c) => (c as HTMLElement).offsetLeft);
    setAt(from.reduce((best, x, i) => (Math.abs(x - el.scrollLeft) < Math.abs(from[best] - el.scrollLeft) ? i : best), 0));
    const her = el.querySelector<HTMLElement>("[data-of=worn]");
    if (her?.offsetLeft) her.style.setProperty("--in", clamp(el.scrollLeft / Math.max(1, her.offsetLeft)).toFixed(3));
    if (calm()) return;
    const edge = el.querySelector<HTMLElement>("li > i");
    if (edge) edge.style.opacity = clamp((el.scrollLeft / Math.max(1, el.clientWidth)) * 5).toFixed(2);
    const [thing, marks] = el.querySelectorAll<HTMLElement>(".ca-ruler > div, .ca-ruler > ol");
    if (!marks || !real) return;
    const k = clamp((el.scrollLeft - from[real - 1]) / Math.max(1, from[real] - from[real - 1]));
    thing.style.transform = k > 0.999 ? "" : `scale(${(1 + (LARGE - 1) * (1 - k)).toFixed(3)})`;
    marks.style.opacity = k > 0.999 ? "" : (k * k).toFixed(3);
  };
  return (
    <div className="ca-jewel" data-in={there || undefined} style={standOf(piece)}>
      <ul ref={rail} className="ca-slides" data-her={worn || undefined} onScroll={(e) => lay(e.currentTarget)}>
        {photo ? <li data-of="worn" style={{ "--in": 1 } as CSSProperties}>
          <button type="button" onClick={() => onTap("worn")} aria-label={`${piece.name}, worn${andRecoloured(piece.her.near)}. Open the photographs`}>
            <Worn piece={piece} onIn={arrived} />
            <Recoloured src={piece.her.near} />
          </button>
        </li> : <li data-of="close" data-run={piece.whole.run} data-wide={(close.stand.w[0] >= 1 && !close.stand.level) || undefined}>
          <button type="button" onClick={() => onTap(whole ? "whole" : "close")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(0)} aria-label={`${piece.name}${whole ? "" : ", close up"}${andRecoloured(close.src)}. Open the photographs`}>
            <Pic
              key={close.src}
              src={close.src}
              fetchPriority="high"
              style={{ aspectRatio: `1 / ${close.ar}`, ...(close.fit && { scale: `${close.fit[0]}`, transformOrigin: `${close.fit[1] * 100}% ${close.fit[2] * 100}%` }), ...(close.soft && { WebkitMaskImage: SOFT, maskImage: SOFT }) }}
              onIn={arrived}
            />
            <Recoloured src={close.src} />
          </button>
          {!worn && <i aria-hidden="true" />}
        </li>}
        {worn && (
          <li data-of="worn">
            <button type="button" onClick={() => (at === 0 ? go(1) : onTap("worn"))} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(1)} aria-label={`${piece.name}, worn${andRecoloured(piece.her.near)}. Open the photographs`}>
              {there && <Worn piece={piece} />}
              <Recoloured src={piece.her.near} />
            </button>
          </li>
        )}
        {last && <li data-of="real" data-run={piece.whole.run} data-made={andRecoloured(large) ? "" : undefined}>
          {there && (
            sized ? (
              <div>
                <Ruler piece={piece} />
              </div>
            ) : (
              <Cut piece={piece.turned ? { ...piece, small: undefined, whole: piece.turned.whole } : piece} />
            )
          )}
          <button type="button" onClick={() => onTap("whole")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(real)} aria-label={`${piece.name} ${sized ? `on a ruler, ${piece.fits ?? piece.size ?? ""}` : piece.turned ? `in ${piece.turned.say.toLowerCase()}, from the side` : "as a whole"}${andRecoloured(large)}. Open the photographs`}>
            <Recoloured src={large} />
          </button>
        </li>}
        {more.map((p, i) => (
          <li key={p.src} data-of="more" data-full={p.ar > 1.1 || undefined}>
            <button type="button" onClick={() => onOpen(p.n)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(real + 1 + i)} aria-label={`${piece.name}, ${p.say[0].toLowerCase() + p.say.slice(1)}${andRecoloured(p.src)}. Open the photographs`}>
              {there && <Pic src={p.src} loading="lazy" />}
              <Recoloured src={p.src} />
            </button>
          </li>
        ))}
      </ul>
      {names.length > 1 && (
        <div className="ca-slides__at" role="group" aria-label="Photographs">
          {names.map((say, n) => (
            <button key={n} type="button" onClick={() => go(n)} aria-label={say} aria-current={n === at || undefined} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Slides;
