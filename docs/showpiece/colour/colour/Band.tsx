import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { fieldOf, Pic, Price, Take } from "./bits";
import { calm, inBand } from "./film";
import { useFlood } from "./flood";
import { percent, rupees } from "./sums";
import type { Spot } from "./Stones";
import type { Piece, Place } from "./types";

const PEEK = 56; // how much of the next piece shows at the edge
/** `share`: what it comes to with the offer in it, its part of the total once it is on. Until then it has its own price. `adds`: what it adds to the total, the offer on all the others in it. */
export type Offer = { piece: Piece; share: number; adds: number; rate: number; held: boolean };

/*
  Her in a strip. Until it is hers the whole strip has the page's one colour,
  and only the jewel is real. Then the piece's own colour floods in from the
  jewel, and she stands in it in her natural ones.
*/
const Her = ({ piece, place, w, h, more, on, near, eager }: { piece: Piece; place: Place; w: number; h: number; more: number; on: boolean; near: boolean; eager?: boolean }) => {
  const { her } = piece;
  const flood = useRef<HTMLSpanElement>(null);
  const [come, setCome] = useState(false);
  /* Her photo is laid over the whole width, also over the part the next one shows in: once she is in her own colours all of it is hers. */
  const f = inBand(her, place, w + more, h);
  const high = f.w * her.ar;
  const box = { width: f.w, height: high, transform: `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px)` };
  /* While it is the next one, the jewel stands in the part of it that shows, and goes to its place as it is drawn in. */
  const aside = { "--aside": `${(PEEK / 2 - f.x - her.fx * f.w).toFixed(1)}px` } as CSSProperties;
  const [x0, y0, x1, y1] = her.gem.box;
  const [atX, atY] = her.at ?? [her.fx, her.fy];
  useFlood(flood, on && come, { x: f.x + atX * f.w, y: f.y + atY * high, w: w + more, h });
  return (
    <>
      <span className="cl-tone">
        {near && (
          <span className="cl-aside" style={aside}>
            <span className="cl-wear" style={box}>
              <Pic className="cl-tone__her" src={her.tone} />
              <span style={{ left: `${x0 * 100}%`, top: `${y0 * 100}%`, width: `${(x1 - x0) * 100}%`, height: `${(y1 - y0) * 100}%` }}>
                <Pic src={her.gem.src} />
              </span>
            </span>
          </span>
        )}
      </span>
      <span ref={flood} className="cl-flood" style={{ ...fieldOf(piece), right: -more }}>
        {(on || eager || come) && (
          <span className="cl-wear" style={box}>
            <Pic src={her.on} onIn={() => setCome(true)} />
          </span>
        )}
      </span>
    </>
  );
};

/* The strip of the piece whose page this is: always in her own colours. */
export const OwnBand = ({ piece, w, h, share, note, onTap }: { piece: Piece; w: number; h: number; share: number; note?: string; onTap: (from: Spot) => void }) => {
  const f = inBand(piece.her, piece.place, w, h);
  return (
    <div className="cl-band">
      <div className="cl-slide" data-on="" data-now="" style={{ ...fieldOf(piece), width: w }}>
        <span className="cl-flood">
          <span className="cl-wear" style={{ width: f.w, height: f.w * piece.her.ar, transform: `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px)` }}>
            <Pic key={piece.her.on} src={piece.her.on} />
          </span>
        </span>
        <button type="button" className="cl-slide__take" onClick={(e) => onTap({ x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 })} aria-label={`Photographs of the ${piece.name}`} />
        <div className="cl-slide__label">
          <p>
            <b>{piece.name}</b>
            <span>{note ?? <Price now={share} piece={piece} roll />}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

/*
  One place on her that is still open: pieces swiped sideways. A tap puts the
  piece on, and its colour floods in.
*/
const Band = ({ place, offers, at, on, w, h, awake, onAt, onToggle, onOpen }: {
  place: Place;
  offers: Offer[];
  at: number;
  on: boolean;
  w: number;
  h: number;
  /** The page is quiet, so the natural colours may be fetched before they are asked for. */
  awake: boolean;
  onAt: (place: Place, index: number) => void;
  onToggle: (place: Place) => void;
  onOpen: (piece: Piece) => void;
}) => {
  const rail = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(at);
  const nearRef = useRef(at);
  const slide = offers.length > 1 ? w - PEEK : w;
  const left = (i: number) => i * slide;

  useEffect(() => {
    const el = rail.current;
    if (!el || nearRef.current === at) return;
    nearRef.current = at;
    setNear(at);
    el.scrollTo({ left: left(at), behavior: "instant" as ScrollBehavior });
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (by: number) => {
    const to = Math.min(offers.length - 1, Math.max(0, nearRef.current + by));
    rail.current?.scrollTo({ left: left(to), behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  return (
    <div className="cl-band" role="group" aria-label={`Something for her ${place}, ${near + 1} of ${offers.length}`}>
      <div
        ref={rail}
        className="cl-rail"
        tabIndex={-1}
        /* The part of the next one that shows is out of reach of its own buttons, so a tap on it lands here. */
        onClick={(e) => e.target === e.currentTarget && e.clientX > slide && move(1)}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.min(offers.length - 1, Math.round(el.scrollLeft / Math.max(1, slide)));
          if (i !== nearRef.current && i >= 0) {
            nearRef.current = i;
            setNear(i);
            onAt(place, i);
          }
        }}
      >
        {offers.map(({ piece: p, share, adds, rate, held }, i) => {
          const me = i === near;
          const worn = held || (on && me);
          const wide = i === offers.length - 1 ? w : slide;
          /* Hers, it takes the whole width: its own colours cover what shows of the next one. */
          const more = w - wide;
          return (
            <div key={p.handle} className="cl-slide" data-on={worn || undefined} data-now={me || undefined} data-next={i > near || undefined} style={{ width: wide, "--more": `${more}px`, "--foot": worn ? p.field : undefined } as CSSProperties} {...(me ? {} : { inert: "" })}>
              <Her piece={p} place={place} w={wide} h={h} more={more} on={worn} near={Math.abs(i - near) < 3} eager={awake && Math.abs(i - near) < 2} />
              <button type="button" className="cl-slide__take" onClick={() => (held ? onOpen(p) : onToggle(place))} aria-pressed={held ? undefined : worn} aria-label={held ? `${p.name}, in your bag` : `Wear it with the ${p.name}, ${rupees(p.price)}${rate ? `, adds ${rupees(adds)} with extra ${percent(rate)} off` : ""}`} />
              <div className="cl-slide__label" style={worn ? fieldOf(p) : undefined}>
                <p>
                  <button type="button" onClick={() => onOpen(p)} disabled={!p.jewel}>
                    <b>{p.name}</b>
                  </button>
                  {p.size && <small>{p.size.split(",")[0]}</small>}
                  <span>
                    {held ? "In your bag" : <Price now={worn ? share : p.price} piece={p} roll />}
                    {offers.length > 1 && (
                      <small aria-hidden="true">
                        {i + 1} / {offers.length}
                      </small>
                    )}
                  </span>
                </p>
                <Take adds={adds} on={worn} />
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" className="cl-arrow" data-to="back" onClick={() => move(-1)} disabled={near === 0} aria-label="The one before">
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12.5 3L5.5 10l7 7" /></svg>
      </button>
      <button type="button" className="cl-arrow" data-to="next" onClick={() => move(1)} disabled={near === offers.length - 1} aria-label="The next one">
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M7.5 3l7 7-7 7" /></svg>
      </button>
    </div>
  );
};

export default memo(Band);
