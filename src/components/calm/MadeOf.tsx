import { useMemo } from "react";
import { traitsOf, type Trait } from "./traits";
import type { Piece } from "./types";

/* A ring that shines, the layers of its coating, a cut stone from the side, a leaf, a shield. */
const DRAWN: Record<Trait["icon"], string> = {
  lasts: "M10.2 6.8a7.6 7.6 0 1 0 0 15.2 7.6 7.6 0 1 0 0-15.2zM10.2 9.4a5 5 0 1 0 0 10 5 5 0 1 0 0-10zM19 1.2c.4 2.7 1.3 3.6 4 4-2.7.4-3.6 1.3-4 4-.4-2.7-1.3-3.6-4-4 2.7-.4 3.6-1.3 4-4z",
  metal: "M12 3l9 4.7-9 4.7-9-4.7zM3 12.2l9 4.7 9-4.7M3 16.7l9 4.7 9-4.7",
  stone: "M6.8 4h10.4L22 9.8 12 20.8 2 9.8zM2 9.8h20M12 4L7.9 9.8 12 20.8M12 4l4.1 5.8L12 20.8",
  skin: "M4.4 20.6c.2-9 5-15.6 15.8-17 .9 9.600-3.600 15-12.700 14.200M4.400 20.600c1.800-4.600 5-8 9.800-10.200",
  years: "M12 2.500l8 2.900v6.100c0 5-3.300 8.300-8 10-4.700-1.700-8-5-8-10V5.400zM8.500 11.900l2.500 2.500 4.700-4.900",
};

/** In two lines, the last word on the second: "18K gold", "PVD". So five of them stand side by side on a small phone. */
const halves = (say: string) => {
  const at = Math.max(say.lastIndexOf(" "), say.lastIndexOf("-")) + 1;
  return [say.slice(0, at), say.slice(at)];
};

/** What it is made of, in four or five marks over the button. */
const MadeOf = ({ piece }: { piece: Piece }) => {
  const traits = useMemo(() => traitsOf(piece), [piece]);
  return (
    <ul className="ca-traits" aria-label="What it is made of">
      {traits.map(({ icon, say }) => (
        <li key={icon}>
          <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true">
            <path d={DRAWN[icon]} />
          </svg>
          {halves(say).map((s) => (
            <span key={s}>{s}</span>
          ))}
        </li>
      ))}
    </ul>
  );
};
export default MadeOf;
