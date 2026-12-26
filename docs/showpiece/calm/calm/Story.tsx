import { useId, useRef, useState, type ReactNode } from "react";
import { PREPAID_RATE } from "@/lib/prepaid";
import { formatDeliveryDate } from "@/lib/serviceability";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { Arrow, Pic, Ruler, Sign, Stars, unparted } from "./bits";
import { calm } from "./film";
import Pin, { dayFor, usePin } from "./Pin";
import { percent } from "./sums";
import type { Asks, Piece, Words } from "./types";

/** She wears it: the photograph from close by, as wide as the page. A tap opens the whole of it. */
/** She wears it. If it is another colour than was chosen, that is said. */
export const Her = ({ piece, chosen, onPhoto }: { piece: Piece; chosen?: string; onPhoto: () => void }) => (
  <section className="ca-her" aria-label="She wears it">
    {piece.her.near && (
      <button type="button" onClick={onPhoto} aria-label={`${piece.name}, worn. Open the photographs`}>
        <Pic key={piece.her.near} src={piece.her.near} style={{ aspectRatio: `1 / ${piece.her.tall}` }} />
      </button>
    )}
    {piece.her.in && chosen && !chosen.split(", ").some((c) => piece.her.in!.split(" and ").includes(c)) && <p className="ca-her__in">She wears it in {piece.her.in.toLowerCase()}</p>}
    <p className="ca-mid">{piece.blurb}</p>
    {piece.tip && <p className="ca-more-of-it">{piece.tip}</p>}
  </section>
);

/** Sentences, each on lines of its own. */
const Each = ({ say }: { say: string[] }) => (
  <>
    {say.map((s) => (
      <span key={s} className="ca-each">
        {s}{" "}
      </span>
    ))}
  </>
);

const LONG = [35, 40, 45, 50, 55];
/** How long a necklace is, on a line of its own; as far as its extender goes the line is thin. */
const Lengths = ({ long: [cm, more] }: { long: [number, number] }) => {
  const [from, to] = [Math.min(33, cm - 3), Math.max(57, cm + more + 3)];
  const at = (n: number) => `${((n - from) / (to - from)) * 100}%`;
  return (
    <div className="ca-long" aria-hidden="true">
      <i style={{ left: at(cm), width: more ? `${(more / (to - from)) * 100}%` : 0 }} />
      <b style={{ left: at(cm) }}>{cm} cm</b>
      <ol>
        {LONG.filter((n) => n > from && n < to).map((n) => (
          <li key={n} style={{ left: at(n) }}>
            {n}
          </li>
        ))}
      </ol>
      <p>
        <span style={{ left: at(40) }}>round the throat</span>
        <span style={{ left: at(50) }}>below the collarbone</span>
      </p>
    </div>
  );
};

/** The piece on a ruler, with what there is to know about its parts, and its size in words. */
export const Real = ({ piece, asks, onFit }: { piece: Piece; asks: Asks; onFit?: () => void }) => (
  <section className="ca-real" aria-label="Its real size">
    <h2 className="ca-h">{piece.real!.cm ? "In its real size" : piece.long ? "How long it is" : "Its size"}</h2>
    {!!piece.real!.cm && <p className="ca-small">Close to life size on most phones</p>}
    {piece.real!.cm ? <Ruler piece={piece} pins /> : piece.long && <Lengths long={piece.long} />}
    <p className="ca-mid">
      <Each say={piece.real!.say} />
    </p>
    {onFit && (
      <p className="ca-small">
        <button type="button" className="ca-link" onClick={onFit}>
          Check your wrist first
        </button>
        : a wrong size cannot be exchanged
      </p>
    )}
    {(piece.sized || piece.choice?.some((c) => c.name === "Size")) && <p className="ca-small">Lay a ring that fits you on a ruler and compare: a wrong size cannot be exchanged</p>}
    {piece.also && (
      <p className="ca-small">
        {piece.also}{" "}
        <a className="ca-link" href={asks.href} target="_blank" rel="noopener noreferrer">
          Ask us on WhatsApp
        </a>
      </p>
    )}
  </section>
);

/** What everybody asks about coated metal, answered in the open, under the metal itself; and what a customer says of it after wearing it. */
export const Stays = ({ stays: { ask, photo, say, more }, quote, asks }: { stays: NonNullable<Piece["stays"]>; quote?: Piece["quote"]; asks: Asks }) => (
  <section className="ca-stays" data-plain={!photo || undefined} aria-label={ask}>
    <h2 className="ca-h">{ask}</h2>
    {photo && <Pic key={photo} src={photo} loading="lazy" />}
    <p className="ca-mid">
      <Each say={say} />
    </p>
    {quote && (
      <figure>
        <blockquote>“{unparted(quote.text)}”</blockquote>
        <figcaption className="ca-small">
          {quote.on}, {quote.when}
        </figcaption>
      </figure>
    )}
    {more.map((s) => (
      <p key={s[0]} className="ca-more-of-it">
        {s.join(" ")}
      </p>
    ))}
    <p>
      <a className="ca-link" href={asks.href} target="_blank" rel="noopener noreferrer">
        Ask us on WhatsApp
      </a>
    </p>
  </section>
);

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
          <Sign />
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
    <Fold title="Delivery" say={piece.pre ? "Free, ships within 2 weeks" : day ? `Free, with you by ${formatDeliveryDate(day.by)}` : "Free, in 3–5 working days"}>
      <p>Free, insured and gift-boxed, to all of India{piece.pre ? ". Your piece is finished by hand and ships within 2 weeks" : " in 3–5 working days"}. Cash on delivery on most pincodes, or pay online for an extra {percent(PREPAID_RATE)} off.</p>
      {!piece.pre && <Pin />}
    </Fold>
    <Fold title="Returns and exchange" say="Only if it arrives faulty, within 7 days">
      <p>If it arrives faulty, tell us within 7 days. We repair it, replace it or give store credit.{piece.sized || piece.check || piece.choice?.some((c) => c.name === "Size") ? " A wrong size cannot be exchanged, so do check yours first." : ""}</p>
      <p>
        <a href={asks.href} target="_blank" rel="noopener noreferrer">
          WhatsApp {asks.number}
        </a>
      </p>
    </Fold>
  </section>
  );
};

/** How it comes: the shop's own photograph of the box, as wide as the page. */
export const Boxed = ({ src }: { src: string }) => (
  <section className="ca-boxed" aria-label="How it comes">
    <Pic src={src} alt="The pink gift box in its tissue paper" loading="lazy" />
    <p className="ca-mid">It comes gift-boxed.</p>
  </section>
);

/** The shop's rating, and what customers wrote, one at a time. */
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
        <span>Our shop is rated {SHOP_RATING} out of 5.</span> <span>{clientsLabel} clients served at our exhibitions.</span>
      </p>
      <ul ref={rail} tabIndex={0} aria-label="What customers wrote, swipe for more" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {said.map((r) => (
          <li key={r.text.slice(0, 40)}>
            <p>“{unparted(r.text)}”</p>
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

/** Who is behind the shop, and where a question goes: the last thing on the page. */
export const Foot = ({ asks }: { asks: Asks }) => (
  <footer className="ca-foot">
    <p>Naira Flore, Nashik</p>
    <p className="ca-small">
      Questions?{" "}
      <a className="ca-link" href={asks.href} target="_blank" rel="noopener noreferrer">
        WhatsApp {asks.number}
      </a>
    </p>
  </footer>
);
