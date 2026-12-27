import { useEffect, useRef, useState } from "react";
import { Cross, Cut, linesOf, Sign } from "./bits";
import { calm } from "./film";
import { tell, useTold, type Ends } from "./fits";
import type { Asks, Piece } from "./types";
import { useOver } from "./useOver";

/** The bracelets for a wrist that this one is too large for, and too small for. */
export type Others = { slim: Piece[]; wide: Piece[] };

/* A wrist with the note round it, seen along the arm: its ends lie over one another, meet, or stay apart. The note goes round clockwise, in degrees from the top, and its last end lies on the outside. */
const round = (from: number, to: number) =>
  Array.from({ length: 73 }, (_, i) => {
    const t = i / 72;
    const a = ((from + (to - from) * t - 90) * Math.PI) / 180;
    const k = 1 + (to - from > 360 ? 0.15 * Math.max(0, (t - 0.55) / 0.45) : 0);
    return `${(32 + 27 * k * Math.cos(a)).toFixed(1)} ${(27 + 20 * k * Math.sin(a)).toFixed(1)}`;
  }).join("L");
const ENDS = { over: round(-26, 392), just: round(4, 356), apart: round(30, 330) };
const Note = ({ ends }: { ends: Ends }) => (
  <svg viewBox="0 0 64 52" width="64" height="52" aria-hidden="true">
    <ellipse cx="32" cy="27" rx="21" ry="14.5" />
    <path d={`M${ENDS[ends]}`} />
  </svg>
);

/** The size of a bracelet, which is also the way to the check. Once she has done it, what came out stands there instead. */
export const Fits = ({ piece, small, onFit }: { piece: Piece; /** It goes on in the middle of a line. */ small?: boolean; onFit: () => void }) => {
  const told = useTold()(piece);
  const size = piece.fits!.replace(/^Fits /, "").replace(/ wrists$/, "");
  return (
    <button type="button" className="ca-link" data-told={told} onClick={onFit}>
      {((say) => (small ? say[0].toLowerCase() + say.slice(1) : say))(told === "just" ? `Fits you, ${size}` : told ? `Too ${told === "over" ? "large" : "small"} for you` : piece.fits!)}
    </button>
  );
};

/*
  Will it fit? Answered with something she has in her purse: a banknote is a
  ruler that everyone has. Which of the three its ends do is hers to say, and
  only then there is an answer.
*/
const Fit = ({ open, asks, othersOf, onOpen, onClose }: { open: Piece | null; asks: Asks; othersOf: (piece: Piece) => Others; onOpen: (piece: Piece) => void; onClose: () => void }) => {
  const [piece, setPiece] = useState<Piece | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const toldOf = useTold();
  useEffect(() => {
    if (open) return setPiece(open);
    const t = window.setTimeout(() => setPiece(null), calm() ? 0 : 240);
    return () => clearTimeout(t);
  }, [open]);
  useOver(!!piece && !!open, box, onClose);
  if (!piece) return null;
  const { size, less, just, more } = piece.check!;
  const { slim, wide } = othersOf(piece);
  const told = toldOf(piece);
  const chat = { href: asks.href, target: "_blank", rel: "noopener noreferrer" };
  return (
    <div ref={box} className="ca-over" data-going={!open || undefined} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Will it fit? Made for wrists of ${size}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ca-sheet ca-fit">
        <button type="button" className="ca-x" onClick={onClose} aria-label="Close">
          <Cross />
        </button>
        <h2 className="ca-h">Will it fit?</h2>
        <p>
          Made for wrists of {size.replace("–", " to ")}. Wrap a ₹500 note, which is 15 cm long, round yours. What do its ends do?
        </p>
        <ul>
          {([["over", less, slim], ["just", just, null], ["apart", more, wide]] as const).map(([ends, say, others]) => {
            const on = told === ends;
            return (
              <li key={ends} data-open={on || undefined}>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => {
                    navigator.vibrate?.(6);
                    tell(piece, ends);
                  }}
                >
                  <Note ends={ends} />
                  <span>{say}</span>
                  <Sign />
                </button>
                <div className="ca-open" data-open={on || undefined} aria-live="polite">
                  <div>
                    {on &&
                      (!others ? (
                        <p className="ca-fit__so">This one fits you.</p>
                      ) : others.length ? (
                        <>
                          <p className="ca-fit__so">Too {ends === "over" ? "large" : "small"} for you. These are made for {ends === "over" ? "slimmer" : "larger"} wrists:</p>
                          {others.map((p) => (
                            <button key={p.handle} type="button" className="ca-fit__so" onClick={() => onOpen(p)}>
                              <Cut piece={p} small />
                              <span>
                                <u>{linesOf(p).name}</u>
                                {/\d/.test(p.fits ?? "") ? p.fits : p.size}
                              </span>
                            </button>
                          ))}
                        </>
                      ) : (
                        <p className="ca-fit__so">
                          Too {ends === "over" ? "large" : "small"} for you. <a {...chat}>Ask us on WhatsApp</a>
                        </p>
                      ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="ca-small">No note? A thread and a ruler do the same. A wrong size cannot be exchanged, so do check it.</p>
      </div>
    </div>
  );
};

export default Fit;
