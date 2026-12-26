import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Big, Cross, Cut, fieldOf, linesOf, Plus, sizeOf, wideOf } from "./bits";
import { calm } from "./film";
import { tell, useTold, type Ends } from "./fits";
import type { Asks } from "./Story";
import type { Piece } from "./types";
import { useOver } from "./useOver";

/** The bracelets for a wrist that this one is too large for, and too small for. */
export type Others = { slim?: Piece; wide?: Piece };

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
export const Fits = ({ piece, short, onFit }: { piece: Piece; /** Where its metal is said as well. */ short?: boolean; onFit: () => void }) => {
  const told = useTold()(piece);
  const { under } = linesOf(piece);
  const metal = short && under !== piece.fits ? `${under!.split(", ")[0]}, ` : "";
  const size = piece.fits!.replace(/^Fits /, "").replace(/ wrists$/, "");
  const say = told === "just" ? (metal ? "fits you" : `Fits you, ${size}`) : told && `${metal ? "t" : "T"}oo ${told === "over" ? "large" : "small"} for you`;
  return (
    <button type="button" className="cl-fits" data-told={told} onClick={onFit}>
      {say ? metal + say : short ? under : piece.fits}
    </button>
  );
};

/** The check itself: a banknote is a ruler that everyone has. Which of the three its ends do is hers to say, and only then there is an answer. */
export const Wrap = ({ piece, slim, wide, asks, onOpen }: { piece: Piece; asks?: Asks; onOpen: (piece: Piece) => void } & Others) => {
  const { less, just, more } = piece.check!;
  const told = useTold()(piece);
  const row = (p: Piece) => `${p.name.replace(/ Bracelet$/, "")}, ${sizeOf(p)!.replace(/^Fits /, "").replace(/^[A-Z]/, (c) => c.toLowerCase()).replace(/ cm$/, "\u00a0cm")}`;
  const ask = asks && { href: asks.href, target: "_blank", rel: "noopener noreferrer" };
  return (
    <div className="cl-wrap">
      <p>Wrap a ₹500 note round your wrist. It is 15 cm long. What do its ends do?</p>
      <ul>
        {([["over", less, slim], ["just", just, piece], ["apart", more, wide]] as const).map(([ends, say, p]) => {
          const on = told === ends;
          const not = `Too ${ends === "over" ? "large" : "small"} for you`;
          return (
            <li key={ends} data-told={on || undefined} data-mine={p === piece || undefined} style={p && p !== piece ? fieldOf(p) : undefined}>
              <button
                type="button"
                className="cl-wrap__ask"
                aria-pressed={on}
                onClick={() => {
                  navigator.vibrate?.(8);
                  tell(piece, ends);
                }}
              >
                <Note ends={ends} />
                <b>{say}</b>
              </button>
              <div className="cl-wrap__so" aria-live="polite">
                <div>
                  {on &&
                    (p === piece ? (
                      <p>
                        <Plus on size={20} />
                        <b>This one fits you</b>
                      </p>
                    ) : p ? (
                      <button type="button" onClick={() => onOpen(p)}>
                        <span className="cl-wrap__tile">
                          <Cut piece={p} />
                        </span>
                        <span>
                          <b>{not}</b>
                          <u>{row(p)}</u>
                        </span>
                      </button>
                    ) : (
                      <p>
                        <span>
                          <b>{not}</b>
                          {ask && <a {...ask}>Ask us on WhatsApp</a>}
                        </span>
                      </p>
                    ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p>No note? A thread and a ruler do the same. Do check it: we do not exchange a wrong size.</p>
      {asks && (
        <p>
          Not sure? <a {...ask}>WhatsApp {asks.number}</a>
        </p>
      )}
    </div>
  );
};

/*
  Will it fit? Answered where she asks it, on the first screen and in the bag,
  with something she has in her purse.
*/
const Fit = ({ open, asks, othersOf, onOpen, onClose }: { open: Piece | null; asks?: Asks; othersOf: (piece: Piece) => Others; onOpen: (piece: Piece) => void; onClose: () => void }) => {
  const [piece, setPiece] = useState<Piece | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) return setPiece(open);
    const t = window.setTimeout(() => setPiece(null), calm() ? 0 : 240);
    return () => clearTimeout(t);
  }, [open]);
  useOver(!!piece && !!open, box, onClose);
  if (!piece) return null;
  return (
    <div ref={box} className="cl-fit" data-going={!open || undefined} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Will it fit? Made for wrists of ${piece.check!.size}`} style={fieldOf(piece)} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cl-fit__sheet" style={{ "--wide": (wideOf(piece.check!.size) + 0.3).toFixed(2) } as CSSProperties}>
        <button type="button" className="cl-x" onClick={onClose} aria-label="Close">
          <Cross />
        </button>
        <p>Made for wrists of</p>
        <Big as="h2">{piece.check!.size}</Big>
        <Wrap piece={piece} asks={asks} onOpen={onOpen} {...othersOf(piece)} />
      </div>
    </div>
  );
};

export default Fit;
