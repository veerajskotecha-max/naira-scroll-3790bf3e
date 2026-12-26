import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PREPAID_RATE } from "@/lib/prepaid";
import { formatDeliveryDate } from "@/lib/serviceability";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { Arrow, Cut, linesOf, Pic, Price, Stars } from "./bits";
import { calm } from "./film";
import Pin, { dayFor, usePin } from "./Pin";
import { percent } from "./sums";
import type { Asks, Piece, Words } from "./types";

/** She wears it: the photograph from close by, as wide as the page. A tap opens the whole of it. */
export const Her = ({ piece, onPhoto }: { piece: Piece; onPhoto: () => void }) => (
  <section className="ca-her" aria-label="She wears it">
    <button type="button" onClick={onPhoto} aria-label={`${piece.name}, worn. Open the photographs`}>
      <Pic key={piece.her.near} src={piece.her.near} />
    </button>
    {piece.blurb && <p>{piece.blurb}</p>}
  </section>
);

const CM = [1, 2, 3, 4, 5, 6, 7];
/** The piece on a ruler, about as large on a phone as it is in the hand, and what there is to know about its parts, each beside a line to the part itself. */
export const Real = ({ piece, onFit }: { piece: Piece; onFit?: () => void }) => {
  const real = piece.real!;
  return (
    <section className="ca-real" aria-label="Its real size">
      <h2 className="ca-h">In its real size</h2>
      <p className="ca-small">About true on most phones</p>
      <div className="ca-ruler" style={{ "--room": `${piece.room ?? 0}px`, "--cms": real.cm } as CSSProperties}>
        <div data-run={piece.whole.run} aria-hidden="true">
          <Pic src={piece.whole.src} loading="lazy" style={{ aspectRatio: `1 / ${piece.whole.ar}` }} />
        </div>
        {piece.pins && (
          <ul className="ca-pins" style={{ aspectRatio: `1 / ${piece.whole.ar}` }}>
            {piece.pins.map(({ at: [x, y], go, by, to, say }) => (
              <li key={say} data-go={go} data-to={to} style={{ "--x": x, "--y": y, "--by": `${by}px` } as CSSProperties}>
                <i aria-hidden="true" />
                <span>{say}</span>
              </li>
            ))}
          </ul>
        )}
        <ol aria-hidden="true">
          {CM.map((n) => (
            <li key={n} style={{ left: `calc(var(--cm) * ${n})` }}>
              {n}
              {n === 1 && <span>cm</span>}
            </li>
          ))}
        </ol>
      </div>
      <p>
        {real.say.map((s) => (
          <span key={s}>{s} </span>
        ))}
      </p>
      {onFit && (
        <p className="ca-small">
          We do not exchange a wrong size, so{" "}
          <button type="button" className="ca-link" onClick={onFit}>
            check your wrist
          </button>
        </p>
      )}
    </section>
  );
};

/** `say`: the one thing to know without opening it. */
const Fold = ({ title, say, children }: { title: string; say?: string; children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="ca-fold" data-open={open || undefined}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <span>
            {title}
            {say && <small>{say}</small>}
          </span>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M3 10h14" />
            <path d="M10 3v14" />
          </svg>
        </button>
      </h3>
      <div id={id} className="ca-open" data-open={open || undefined} {...(open ? {} : { inert: "" })}>
        <div>
          <div className="ca-fold__in">{children}</div>
        </div>
      </div>
    </div>
  );
};

/** What is left to look up. */
export const Know = ({ piece, asks }: { piece: Piece; asks: Asks }) => {
  const day = dayFor(usePin());
  return (
  <section className="ca-know" aria-label="More about it">
    <Fold title="Details" say={piece.made}>
      <p>{piece.about}</p>
      <dl>
        {(piece.details ?? []).map((d) => {
          const i = d.indexOf(": ");
          return (
            <div key={d}>
              <dt>{d.slice(0, i)}</dt>
              <dd>{d.slice(i + 2)}</dd>
            </div>
          );
        })}
      </dl>
    </Fold>
    <Fold title="Care and plating" say="Plating assured for 3 years">
      <p>{piece.care}</p>
      {piece.pvd && <p>{piece.pvd}</p>}
      <p>The plating is assured for 3 years.</p>
    </Fold>
    <Fold title="Delivery" say={day ? `Free, with you by ${formatDeliveryDate(day.by)}` : "Free, in 3–5 working days"}>
      <p>Free, insured and gift-boxed, from Mumbai to all of India in 3–5 working days. Cash on delivery on most pincodes, or pay online for an extra {percent(PREPAID_RATE)} off.</p>
      <Pin />
    </Fold>
    <Fold title="Returns and exchange" say="Faulty? Tell us within 7 days">
      <p>If it arrives faulty, tell us within 7 days. We repair it, replace it or give store credit.{piece.size || piece.check ? " We do not exchange a wrong size, so do check yours." : ""}</p>
      <p>
        <a href={asks.href} target="_blank" rel="noopener noreferrer">
          WhatsApp {asks.number}
        </a>
      </p>
    </Fold>
  </section>
  );
};

/** The shop's rating, and what customers wrote, one at a time, the most fitting first. */
export const Said = ({ said }: { said: Words[] }) => {
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const go = (by: number) => {
    const el = rail.current!;
    el.scrollTo({ left: (at + by) * el.clientWidth, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  return (
    <section className="ca-said" aria-label="What customers say">
      <Stars value={SHOP_RATING} />
      <p className="ca-small">
        The shop is rated {SHOP_RATING} out of 5, trusted by {clientsLabel} customers
      </p>
      <ul ref={rail} tabIndex={0} aria-label="What customers wrote, swipe for more" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {said.map((r) => (
          <li key={r.text.slice(0, 40)}>
            <p>{r.text}</p>
            <small>
              <span className="ca-sr">{r.stars} out of 5. </span>
              {r.on}, {r.when}
            </small>
          </li>
        ))}
      </ul>
      <div className="ca-said__go">
        <button type="button" onClick={() => go(-1)} disabled={at === 0} aria-label="The review before">
          <Arrow back />
        </button>
        <span aria-hidden="true">
          {at + 1} / {said.length}
        </span>
        <button type="button" onClick={() => go(1)} disabled={at === said.length - 1} aria-label="The next review">
          <Arrow />
        </button>
      </div>
    </section>
  );
};

/** Pieces two by two: the whole piece on white, its name, its price. */
export const Grid = ({ pieces, now, onOpen }: { pieces: Piece[]; now?: string; onOpen: (piece: Piece) => void }) => (
  <ul className="ca-grid">
    {pieces.map((p) => (
      <li key={p.handle}>
        <button type="button" onClick={() => onOpen(p)} aria-current={(p.family ?? p.handle) === now || undefined}>
          <Cut piece={p} loading="lazy" />
          <b>{p.family ? "Baguette Bracelet" : linesOf(p).name}</b>
          <small>{p.family ? "Seven colours" : <Price piece={p} />}</small>
        </button>
      </li>
    ))}
  </ul>
);
