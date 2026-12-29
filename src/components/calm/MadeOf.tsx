import { useMemo } from "react";
import { traitsOf, type Trait } from "./traits";
import type { Piece } from "./types";

/* A ring that shines, the layers of its coating, a cut stone from the side. */
const DRAWN: Record<Trait["icon"], string> = {
  lasts: "M10.2 6.8a7.6 7.6 0 1 0 0 15.2 7.6 7.6 0 1 0 0-15.2zM10.2 9.4a5 5 0 1 0 0 10 5 5 0 1 0 0-10zM19 1.2c.4 2.7 1.3 3.6 4 4-2.7.4-3.6 1.3-4 4-.4-2.7-1.3-3.6-4-4 2.7-.4 3.6-1.3 4-4z",
  metal: "M12 3l9 4.7-9 4.7-9-4.7zM3 12.2l9 4.7 9-4.7M3 16.7l9 4.7 9-4.7",
  stone: "M6.8 4h10.4L22 9.8 12 20.8 2 9.8zM2 9.8h20M12 4L7.9 9.8 12 20.8M12 4l4.1 5.8L12 20.8",
};

/** What it is made of, in two or three marks over the buttons. */
const MadeOf = ({ piece }: { piece: Piece }) => {
  const traits = useMemo(() => traitsOf(piece), [piece]);
  return (
    <ul className="ca-traits" aria-label="What it is made of">
      {traits.map(({ icon, say }) => (
        <li key={icon}>
          <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true">
            <path d={DRAWN[icon]} />
          </svg>
          {say}
        </li>
      ))}
    </ul>
  );
};
export default MadeOf;
