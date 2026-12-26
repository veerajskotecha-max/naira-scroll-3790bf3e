import { useRef, useState } from "react";
import { Pic } from "./bits";
import { calm } from "./film";
import { standOf } from "./Jewel";
import type { Piece } from "./types";

const SAY = { close: "Close up", worn: "Worn", whole: "The whole piece" };
/*
  The first screen of a piece that has one colour only: its close-up, then she
  wears it, then the whole of it. A swipe goes from one to the next, a tap opens
  the one that is there.
*/
const Slides = ({ piece, onTap, onIn }: { piece: Piece; onTap: (n: number) => void; /** The first photo is there. */ onIn: () => void }) => {
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [there, setThere] = useState(false);
  const photos = piece.photos!;
  const go = (n: number) => rail.current!.scrollTo({ left: n * rail.current!.clientWidth, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  return (
    <div className="ca-jewel" data-in={there || undefined} style={standOf(piece)}>
      <ul ref={rail} className="ca-slides" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {photos.map((p, n) => (
          <li key={p.src} data-of={p.of}>
            <button type="button" onClick={() => onTap(n)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(n)} aria-label={`${p.say}. Open the photographs`}>
              {(n === 0 || there) && (
                <Pic
                  src={p.src}
                  fetchPriority={n ? "low" : "high"}
                  style={p.of === "worn" ? { objectPosition: `${piece.her.fx * 100}% ${piece.her.fy * 100}%` } : { aspectRatio: `1 / ${p.ar}` }}
                  onIn={() => {
                    if (n) return;
                    setThere(true);
                    onIn();
                  }}
                />
              )}
            </button>
          </li>
        ))}
      </ul>
      <div className="ca-slides__at">
        {photos.map((p, n) => (
          <button key={p.src} type="button" onClick={() => go(n)} aria-current={n === at || undefined} aria-label={SAY[p.of]} />
        ))}
      </div>
    </div>
  );
};

export default Slides;
