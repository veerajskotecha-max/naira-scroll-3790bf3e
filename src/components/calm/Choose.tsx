import { useEffect, useRef, useState } from "react";
import { canBe, chosenOf, Cross, firstPicks, INSIDE, Pic, Price, To } from "./bits";
import { calm } from "./film";
import type { Option, Piece } from "./types";
import { useOver } from "./useOver";

export type Picks = (string | undefined)[];

/** Colours or metals side by side, each one real stone or the metal itself. The chosen one stands under a line and is said in words elsewhere. */
export const Marks = <T extends { say: string; mark?: string; out?: boolean; /** Its own page, if it has one. */ to?: string; name?: string }>({ of, now, label, rest = 0, loading, onPick, onRest }: { of: T[]; now?: string; label: string; /** In a long list they come when she is near them. */ loading?: "lazy"; /** So many more than there is room for. */ rest?: number; onPick: (one: T) => void; onRest?: () => void }) => (
  <div className="ca-marks" role="radiogroup" aria-label={label}>
    {of.map((o) => {
      const own = { role: "radio", "aria-checked": o.say === now, "aria-label": o.out ? `${o.say}, sold out` : o.say, "data-out": o.out || undefined } as const;
      const pic = <Pic src={o.mark} alt={o.name} loading={loading} />;
      return o.to ? (
        <To key={o.say} {...own} to={o.to} onGo={() => onPick(o)}>
          {pic}
        </To>
      ) : (
        <button key={o.say} type="button" {...own} onClick={() => onPick(o)}>
          {pic}
        </button>
      );
    })}
    {rest > 0 && (
      <button type="button" className="ca-marks__rest" onClick={onRest} aria-label={`${rest} more colours`}>
        +{rest}
      </button>
    )}
  </div>
);

/** What there is to choose of a piece: its colour or metal by a photograph of it, its size in US numbers. What cannot be had is struck through. */
const Choose = ({ piece, picks, only, missing, how, onHow, onPick }: { piece: Piece; picks: Picks; /** The rest of it is settled. */ only?: "Size"; /** She was asked for it, and in which words, if nothing else says them. */ missing?: boolean | string; /** Each size says its millimetres, too, and under them stands how to measure. */ how?: boolean; /** To the size guide: the way there stands right under the sizes. */ onHow?: () => void; onPick: (picks: Picks) => void }) => (
  <>
    {piece.choice!.map((c, at) => {
      if (only && c.name !== only) return null;
      /* Another colour is always there to be looked at; a size it does not come in is let go. */
      const take = (say: string) => {
        navigator.vibrate?.(5);
        const next = picks.map((p, i) => (i === at ? say : p));
        onPick(next.map((p, i) => (i !== at && p && piece.choice![i].name === "Size" && !canBe(piece, next, i, p) ? undefined : p)));
      };
      if (c.name !== "Size") return <Marks key={c.name} label={c.name} of={c.of.map((o) => ({ ...o, out: o.out || !canBe(piece, [], at, o.say) }))} now={picks[at]} onPick={(o: Option) => take(o.say)} />;
      return (
        <div key={c.name} className="ca-ring" data-how={how || undefined}>
          <div className="ca-sizes" role="radiogroup" aria-label="Ring size" data-missing={(!!missing && !picks[at]) || undefined}>
            <span aria-hidden="true">
              US
              {how && <small>mm</small>}
            </span>
            {c.of.map((o) => (
              <button key={o.say} type="button" role="radio" aria-checked={picks[at] === o.say} aria-label={INSIDE[o.say] ? `${o.say}, ${INSIDE[o.say]} millimetres inside` : o.say} disabled={!canBe(piece, picks, at, o.say)} onClick={() => take(o.say)}>
                {o.say.replace("US ", "")}
                {how && <small aria-hidden="true">{INSIDE[o.say]}</small>}
              </button>
            ))}
          </div>
          {onHow && !how && (
            <p className="ca-small">
              {typeof missing === "string" && !picks[at] && (
                <b className="ca-asks" role="alert">
                  {missing}
                </b>
              )}
              <button type="button" className="ca-link" onClick={onHow}>
                Size guide
              </button>
            </p>
          )}
          <div className="ca-open" data-open={how || undefined} aria-live="polite">
            <div>{how && <p className="ca-small">Measure a ring that fits you, straight across the inside, in millimetres.</p>}</div>
          </div>
        </div>
      );
    })}
  </>
);

/** Whether it can go into the bag as it is chosen, and if not, what to say on the button. */
export const lacks = (piece: Piece, picks: Picks): string | null => {
  if (!piece.choice) return null;
  const at = piece.choice.findIndex((c, i) => c.name !== "Size" && !!picks[i] && !canBe(piece, [], i, picks[i]!));
  if (at >= 0) return `${picks[at]} is sold out`;
  if (!picks.every(Boolean)) return "Choose your size";
  /* Each of them can be had, but not together: the last one has gone while she was looking. */
  return !piece.ok || piece.ok.includes(picks.join(" / ")) ? null : `${picks.find((p, i) => p && piece.choice![i].name === "Size") ?? picks.join(", ")} is sold out`;
};

/** From the shop straight into the bag: what is still to be chosen, over the page. */
export const Quick = ({ open, onClose, onAdd }: { open: Piece | null; onClose: () => void; onAdd: (piece: Piece) => void }) => {
  const [piece, setPiece] = useState<Piece | null>(null);
  const [picks, setPicks] = useState<Picks>([]);
  const [asked, setAsked] = useState(false);
  const [how, setHow] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) {
      setPiece(open);
      setAsked(false);
      setHow(false);
      return setPicks(firstPicks(open));
    }
    const t = window.setTimeout(() => setPiece(null), calm() ? 0 : 240);
    return () => clearTimeout(t);
  }, [open]);
  useOver(!!piece && !!open, box, onClose);
  if (!piece || picks.length !== piece.choice!.length) return null;
  const not = lacks(piece, picks);
  const seen = piece.choice!.map((c, i) => c.of.find((o) => o.say === picks[i])?.tile).find(Boolean) ?? piece.tile?.piece;
  return (
    <div ref={box} className="ca-over" data-going={!open || undefined} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Choose your ${piece.name}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ca-sheet ca-quick">
        <button type="button" className="ca-x" onClick={onClose} aria-label="Close">
          <Cross />
        </button>
        <div className="ca-quick__of">
          <Pic key={seen} src={seen} />
          <p>
            <b>{piece.name}</b>
            <span className="ca-price">
              <Price piece={piece} />
            </span>
            <small>{picks.filter(Boolean).join(", ")}</small>
          </p>
        </div>
        <Choose piece={piece} picks={picks} missing={asked} how={how} onHow={() => setHow(true)} onPick={setPicks} />
        <button type="button" className="ca-buy" data-not={not ?? undefined} onClick={() => (not ? setAsked(true) : onAdd(chosenOf(piece, picks)))}>
          {not ?? "Add to bag"}
        </button>
      </div>
    </div>
  );
};

export default Choose;
