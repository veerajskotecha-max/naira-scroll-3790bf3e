import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/useBackToClose";
import { PREPAID_RATE } from "@/lib/prepaid";
import { formatDeliveryDate } from "@/lib/serviceability";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { Cross, indian, linesOf, listOf, Own, Pic, Ruler, Sign, Stars, To, tooWide, unparted } from "./bits";
import { calm } from "./film";
import type { Ways } from "./Head";
import { dayFor, usePin } from "./Pin";
import { percent } from "./sums";
import type { Asks, Piece, Words } from "./types";
import { useOver } from "./useOver";
import { useWide } from "./useWide";

/** She wears it: the photograph from close by, as wide as the page. A tap opens the whole of it. */
/** She wears it. If it is another colour than was chosen, that is said. */
export const Her = ({ piece, chosen, bare, onPhoto }: { piece: Piece; chosen?: string; /** Her photograph is among the others already. */ bare?: boolean; onPhoto: () => void }) => (
  <section className="ca-her" data-bare={bare || undefined} aria-label={bare ? "About it" : "She wears it"}>
    {piece.her.near && !bare && (
      <button type="button" onClick={onPhoto} aria-label={`${piece.name}, worn. Open the photographs`}>
        <Pic key={piece.her.near} src={piece.her.near} loading="lazy" style={{ aspectRatio: `1 / ${piece.her.tall}` }} />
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
        <span style={{ left: at(38) }}>round the throat</span>
        <span style={{ left: at(45) }}>on the collarbone</span>
        <span style={{ left: at(52) }}>below it</span>
      </p>
    </div>
  );
};

/** The piece on a ruler, with what there is to know about its parts, and its size in words. */
export const Real = ({ piece, asks, wider, onFit, onOpen }: { piece: Piece; asks: Asks; /** Those for a larger wrist, the closest first. */ wider?: Piece[]; onFit?: () => void; onOpen?: (piece: Piece) => void }) => {
  /* Only a phone is about as wide as every other; how large it is on a computer nobody knows. */
  const wide = useWide();
  const on = !!piece.real!.cm;
  const life = on && !wide && !tooWide(piece);
  return (
    <section className="ca-real" aria-label="Its size">
      <h2 className="ca-h">{life ? "In its real size" : piece.long && !on ? "How long it is" : "Its size"}</h2>
      {life && <p className="ca-small">Close to life size on most phones</p>}
      {on && !life && !wide && <p className="ca-small">A little smaller than life, so all of it is seen</p>}
      {on && <Ruler piece={piece} pins />}
      {piece.long && <Lengths long={piece.long} />}
      <p className="ca-mid">
        <Each say={piece.real!.say.map(indian)} />
      </p>
      {onFit && (
        <p className="ca-small">
          <button type="button" className="ca-link" onClick={onFit}>
            Check your wrist against it
          </button>
          , as a wrong size cannot be exchanged
        </p>
      )}
      {!!wider?.length && onOpen && (
        <p className="ca-small ca-wider">
          Larger wrist?
          {wider.map((p) => (
            <span key={p.handle}>
              <button type="button" className="ca-link" onClick={() => onOpen(p)}>
                {linesOf(p).name}
              </button>
              {/[\d.]+(?=\s?cm)/.test(p.fits ?? "") ? `, up to ${/[\d.]+(?=\s?cm)/.exec(p.fits!)![0]} cm` : ", flexible, slips over the hand"}
            </span>
          ))}
        </p>
      )}
      {(piece.sized || piece.choice?.some((c) => c.name === "Size")) && <p className="ca-small">Lay a ring that fits you on a ruler and compare. A wrong size cannot be exchanged.</p>}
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
};

/** What everybody asks about coated metal, answered in the open, under the metal itself; and what it wants in return. */
export const Stays = ({ stays: { ask, photo, say } }: { stays: NonNullable<Piece["stays"]> }) => (
  <section className="ca-stays" data-plain={!photo || undefined} aria-label={ask}>
    <h2 className="ca-h">{ask}</h2>
    {photo && <Pic key={photo} src={photo} loading="lazy" />}
    <p className="ca-mid">
      <Each say={say} />
    </p>
  </section>
);

/** `say`: the one thing to know without opening it. `show`: she has asked for it, so it is open. */
const Fold = ({ title, say, show, children }: { title: string; say?: string; show?: boolean; children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (show) setOpen(true);
  }, [show]);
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
export const Know = ({ piece, asks, show, plain }: { piece: Piece; asks: Asks; /** She has come here by its name at the top. */ show?: boolean; /** On a computer its details stand there in the open. */ plain?: boolean }) => {
  /* Worn on a wrist or a finger: a wrong size stays with her, and she is told so before she opens anything. */
  const sized = !!(piece.sized || piece.check || piece.choice?.some((c) => c.name === "Size"));
  const day = dayFor(usePin());
  const details = (
    <>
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
    </>
  );
  return (
  <section className={plain ? "ca-know ca-fold" : "ca-know"} data-plain={plain || undefined} aria-label="More about it">
    {plain ? (
      <>
        <h2 className="ca-h">Details</h2>
        <div className="ca-fold__in">{details}</div>
      </>
    ) : (
      <Fold title="Details" say={piece.made} show={show}>
        {details}
      </Fold>
    )}
    {!!piece.stays?.more.length && (
      <Fold title="Looking after it" say={/water are fine/.test(piece.stays.more.slice(-1)[0][0]) ? "Water is fine, perfume is not" : piece.stays.more.slice(-1)[0][0].replace(/\.$/, "")}>
        {piece.stays.more.map((s) => (
          <p key={s[0]}>{s.join(" ")}</p>
        ))}
      </Fold>
    )}
    <Fold title="Delivery and returns" say={`${piece.pre ? "Free, ships within 2 weeks" : day ? `Free, with you by ${formatDeliveryDate(day.by)}` : "Free, in 3–5 working days"}. ${sized ? "A wrong size cannot be exchanged" : "Faulty on arrival? Tell us within 7 days"}`}>
      <p>Free, insured and gift-boxed, to all of India{piece.pre ? ". Your piece is finished by hand and ships within 2 weeks" : " in 3–5 working days"}. Cash on delivery on most pincodes, or pay online for an extra {percent(PREPAID_RATE)} off.</p>
      <p>If it arrives faulty, tell us within 7 days. We repair it, replace it or give store credit.{sized ? " A wrong size cannot be exchanged, so do check yours first." : ""}</p>
      <p>
        <a href={asks.href} target="_blank" rel="noopener noreferrer">
          WhatsApp {asks.number}
        </a>
      </p>
    </Fold>
  </section>
  );
};

/** One photograph a customer sent, large, with what was written to it. */
const Sent = ({ open, onClose }: { open: { photo: string; of: Words } | null; onClose: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const [was, setWas] = useState(open);
  useEffect(() => {
    if (open) return setWas(open);
    const t = window.setTimeout(() => setWas(null), calm() ? 0 : 240);
    return () => clearTimeout(t);
  }, [open]);
  useOver(!!was && !!open, box, onClose);
  const it = open ?? was;
  if (!it) return null;
  return (
    <div ref={box} className="ca-over" data-going={!open || undefined} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`A customer's photograph: ${it.of.on}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ca-sheet ca-sent">
        <button type="button" className="ca-x" onClick={onClose} aria-label="Close">
          <Cross />
        </button>
        <Pic key={it.photo} src={it.photo} />
        <Review of={it.of} />
      </div>
    </div>
  );
};

/** What one customer wrote: the stars, the words, what was bought and when. */
const Review = ({ of }: { of: Words }) => (
  <div className="ca-review">
    <p className="ca-review__by">
      <Stars value={of.stars} size={13} />
      <span className="ca-sr">{of.stars} out of 5. </span>
      <span>Verified buyer</span>
    </p>
    <p>{unparted(of.text)}</p>
    <small>
      {of.on}, {of.when}
    </small>
  </div>
);

const FIRST = 2; // so many reviews are open to begin with
/** What customers say: the shop's rating, their own photographs, and their words under one another. */
export const Said = ({ said }: { said: Words[] }) => {
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<{ photo: string; of: Words } | null>(null);
  const ask = useCallback((on: boolean) => !on && setOpen(null), []);
  const { requestClose } = useBackToClose("caSent", !!open, ask);
  const photos = said.flatMap((of) => (of.photos ?? []).map((photo) => ({ photo, of }))).sort((a, b) => Number(!!a.of.late) - Number(!!b.of.late));
  return (
    <section className="ca-said" aria-label="What clients say">
      <h2 className="ca-h">What clients say</h2>
      <p className="ca-said__of">
        <Stars value={SHOP_RATING} /> <b>{SHOP_RATING}/5</b> <span>Trusted by {clientsLabel} clients</span>
      </p>
      <ul className="ca-said__photos" aria-label="Photographs from customers">
        {photos.map((p) => (
          <li key={p.photo}>
            <button type="button" onClick={() => setOpen(p)} aria-label={`${p.of.on}, a customer's photograph. Open it`}>
              <Pic src={p.photo} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      <ul className="ca-said__words">
        {said.slice(0, all ? undefined : FIRST).map((r) => (
          <li key={r.text.slice(0, 40)}>
            <Review of={r} />
          </li>
        ))}
      </ul>
      {!all && said.length > FIRST && (
        <button type="button" className="ca-put" onClick={() => setAll(true)}>
          Read more reviews
        </button>
      )}
      <Sent open={open} onClose={requestClose} />
    </section>
  );
};

/** The newspapers and magazines that wrote about the shop: their own marks, all in one grey. */
export const Press = ({ src, ar }: { src: string; ar: number }) => (
  <section className="ca-press" aria-label="As featured in">
    <h2 className="ca-small">As featured in</h2>
    <Pic src={src} alt="The Times of India, Lokmat, Maharashtra Times, Times Now and Fashionista" loading="lazy" style={{ aspectRatio: `1 / ${ar}` }} />
  </section>
);

/** Who is behind the shop, and where a question goes: the last thing on the page. */
/** Where to go on from the end of a page, and who is behind the shop. */
const HELP = [
  ["Delivery & returns", "/exchange-return-policy"],
  ["Track an order", "/track-order"],
  ["Contact", "/contact"],
  ["FAQs", "/faqs"],
  ["Privacy", "/privacy"],
  ["Terms", "/terms"],
] as const;
/** The shop's own pages: what happens to a faulty piece, where an order is, who is behind it. */
export const Help = ({ asks, of = HELP, also = [], first = of.length, label = "Help" }: { asks: Asks; of?: readonly (readonly [say: string, to: string])[]; /** So many of them stand before what is no page of its own. */ first?: number; /** What is no page of its own. */ also?: { say: string; go: () => void }[]; label?: string }) => (
  <ul className="ca-help" aria-label={label}>
    {[
      ...of.slice(0, first).map(([say, to]) => ({ say, to, go: undefined })),
      ...also.map(({ say, go }) => ({ say, go, to: "" })),
      ...of.slice(first).map(([say, to]) => ({ say, to, go: undefined })),
    ].map(({ say, to, go }) => (
      <li key={say}>
        {go ? (
          <button type="button" onClick={go}>
            {say}
          </button>
        ) : (
          <Own asks={asks} to={to}>
            {say}
          </Own>
        )}
      </li>
    ))}
  </ul>
);

export const Foot = ({ asks, ways }: { asks: Asks; /** The kinds of pieces; the first is the whole shop. */ ways?: Ways }) => (
  <footer className="ca-foot">
    {ways && (
      <nav aria-label="Go on to">
        {ways.of.map((k, i) => (
          <To key={k} to={listOf(k)} aria-current={k === ways.now || undefined} onGo={() => ways.onPick(k)}>
            {i ? k : "Shop all"}
          </To>
        ))}
        <Own asks={asks} to="/customize">
          Custom outfits
        </Own>
        <Own asks={asks} to="/gifting">
          Gifting
        </Own>
      </nav>
    )}
    <Help asks={asks} />
    <p>Naira Flore</p>
    <p className="ca-small">
      Questions?{" "}
      <a className="ca-link" href={asks.href} target="_blank" rel="noopener noreferrer">
        WhatsApp {asks.number}
      </a>
      {" or "}
      <a className="ca-link" href="https://www.instagram.com/nairaflore/" target="_blank" rel="noopener noreferrer">
        Instagram
      </a>
    </p>
  </footer>
);
