import type { CSSProperties, ReactNode } from "react";
import { andRecoloured, inOther, Pic, Recoloured } from "./bits";
import { Worn } from "./Slides";
import type { Piece } from "./types";

/*
  On a computer all photographs of a piece are there at once, two by two: what
  she has chosen, she wears it, and the others. Where the stones turn, that
  stage stands above them, as wide as both. The last photograph, how it arrives,
  is there when it makes them even, or lies across both under the only two. One
  in another colour says which; one of her wearing another colour than was
  chosen is left out. A click opens the photograph.
*/
const Shots = ({ piece, first, colour, stage, onTap, onIn }: {
  piece: Piece;
  /** The colour or metal she has chosen. */
  colour?: string;
  /** The photograph of the colour or metal she has chosen. */
  first?: string;
  stage?: ReactNode;
  onTap: (n: number) => void;
  onIn?: () => void;
}) => {
  const colours = new Set(piece.choice?.flatMap((c) => c.of.map((o) => o.say)));
  const all = (piece.photos ?? []).map((p, n) => ({ ...p, n })).filter((p) => (!stage || p.of !== "close") && !(p.of === "more" && inOther(piece, colour, p.say)));
  const rank = (p: (typeof all)[number], i: number) => (p.src === first ? 0 : !stage && !i && !first ? 1 : p.of === "worn" ? 2 : 3);
  const list = all.map((p, i) => ({ ...p, rank: rank(p, i) })).sort((a, b) => a.rank - b.rank);
  /* Beside the stage, and where there are more, how it arrives is only there when it makes them even; under two it lies across both. */
  if ((stage ? list.length > 2 : list.length > 3) && list.length % 2) list.pop();
  return (
    <ul className="ca-shots" data-odd={list.length % 2 ? "" : undefined} aria-label={`Photographs of the ${piece.name}`}>
      {stage && <li data-of="stage">{stage}</li>}
      {list.map((p, i) => {
        const src = (p.of === "worn" && piece.her.near) || p.src;
        return <li key={p.src} data-of={p.of} data-run={p.run} style={{ "--ar": p.ar } as CSSProperties}>
          <button type="button" onClick={() => onTap(p.n)} aria-label={`${p.say}${andRecoloured(src)}. Open the photographs`}>
            {p.of === "worn" && piece.her.near ? (
              <Worn piece={piece} />
            ) : (
              <>
                {p.shade && <Pic src={p.shade} />}
                <Pic src={p.src} loading={i > 3 ? "lazy" : undefined} fetchPriority={i ? undefined : "high"} onIn={i ? undefined : onIn} />
              </>
            )}
            {p.of === "whole" && p.src !== first && colours.has(p.say) && <small>{p.say}</small>}
            <Recoloured src={src} />
          </button>
        </li>;
      })}
    </ul>
  );
};

export default Shots;
