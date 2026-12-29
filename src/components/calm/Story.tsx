import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { INSTAGRAM } from "@/data/contact";
import { useBackToClose } from "@/hooks/useBackToClose";
import { PREPAID_RATE } from "@/lib/prepaid";
import { clientsLabel, RETURNS, SHOP_RATING } from "@/lib/trust";
import { andRecoloured, Cross, listOf, Own, Pic, Recoloured, Ruler, Sign, Stars, To, unparted } from "./bits";
import { calm } from "./film";
import Guide, { cardOf } from "./Guide";
import type { Ways } from "./Head";
import Pin from "./Pin";
import { percent } from "./sums";
import { detailsOf } from "./traits";
import type { Asks, Piece, Words } from "./types";
import { useOver } from "./useOver";

/** She wears it: the photograph from close by, as wide as the page, and not a word to it, unless she wears another colour than was chosen. A tap opens the whole of it. */
export const Her = ({ piece, chosen, onPhoto }: { piece: Piece; chosen?: string; onPhoto: () => void }) => {
  if (!piece.her.near) return null;
  const other = !!piece.her.in && !!chosen && !chosen.split(", ").some((c) => piece.her.in!.split(" and ").includes(c));
  return (
    <section className="ca-her" aria-label="She wears it">
      <button type="button" onClick={onPhoto} aria-label={`${piece.name}, worn${andRecoloured(piece.her.near)}. Open the photographs`}>
        <Pic key={piece.her.near} src={piece.her.near} loading="lazy" style={{ aspectRatio: `1 / ${piece.her.tall}` }} />
        <Recoloured src={piece.her.near} />
      </button>
      {other && <p className="ca-her__in">She wears it in {piece.her.in!.toLowerCase()}</p>}
    </section>
  );
};

/** How large it is, in as few words as there are: the wrist it is made for, or its measure. */
export const largeOf = (piece: Piece) => {
  const say = [piece.check && piece.fits, piece.measure, piece.fits].find((s) => s && s !== "choose your size") || piece.real?.say[0].replace(/\.$/, "");
  return say && say[0].toUpperCase() + say.slice(1);
};

/** The piece on a ruler, and its size in one line. */
export const Real = ({ piece }: { piece: Piece }) => (
  <section className="ca-real" aria-label="Its size">
    <h2 className="ca-h">Size</h2>
    <Ruler piece={piece} lazy />
    <p>{largeOf(piece)}</p>
  </section>
);

/** A line that opens: everything there is to read stands in one of these. `show`: she has asked for it, so it is open; a number goes up with every time she asks. `late`: a picture that is fetched once it has been open. */
const Fold = ({ title, show, late, children }: { title: string; show?: boolean | number; late?: ReactNode; children?: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [been, setBeen] = useState(false);
  useEffect(() => {
    if (show) setOpen(true);
  }, [show]);
  useEffect(() => {
    if (open) setBeen(true);
  }, [open]);
  const id = useId();
  return (
    <div className="ca-fold" data-open={open || undefined}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {title}
          <Sign />
        </button>
      </h3>
      <div id={id} className="ca-open" data-open={open || undefined} {...(open ? {} : { inert: "" })}>
        <div>
          <div className="ca-fold__in">
            {children}
            {(open || been) && late}
          </div>
        </div>
      </div>
    </div>
  );
};

/* The list says what it is made of and how large it is. Of its description only this is said besides: what a name must not let her believe, and how it goes on. */
const BESIDES = /sold here|detachable|on each of two fingers|rather than (?:amethyst|sapphire|emerald|solid)|, not (?:emerald|a pearl)|no piercing|slides onto the|slides on at the|slip it on sideways/i;
const besides = (about = "") => (about.match(/[^.!?]+(?:\.\d[^.!?]*)*[.!?]+/g) ?? []).filter((s) => BESIDES.test(s)).join("");

/** All there is to read about it, under the buttons, in four lines that open. `guide`: how often she has asked for the size guide; `at`: where it stands. */
export const Know = ({ piece, chosen, asks, guide, at }: { piece: Piece; chosen?: string; asks: Asks; guide?: number; at?: RefObject<HTMLDivElement> }) => {
  /* What the list says of its care stands under Care; what the ruler says besides its first words, here. */
  const rows = [...detailsOf(piece, chosen).map((d) => [d.slice(0, d.indexOf(": ")), d.slice(d.indexOf(": ") + 2)]), ...(piece.check ? [["Fits", piece.fits!.replace(/^Fits /, "")]] : []), ...(piece.also ? [["Other sizes", piece.also]] : [])];
  return (
    <section className="ca-know" aria-label="More about it">
      <Fold title="Details">
        <p>
          <b>{piece.blurb}</b>{besides(piece.about)}
        </p>
        <dl>
          {rows.map(([of, say]) => (
            <div key={of + say}>
              <dt>{of}</dt>
              <dd>{say}</dd>
            </div>
          ))}
        </dl>
      </Fold>
      <div ref={at}>
        <Fold title="Size guide" show={guide} late={cardOf(piece)}>
          <Guide piece={piece} chosen={chosen} />
        </Fold>
      </div>
      {piece.stays && (
        <Fold title="Care">
          {[piece.stays.say, ...piece.stays.more.filter((m) => !m[0].startsWith("The colour is bonded"))].map((s) => (
            <p key={s[0]}>{s.join(" ")}</p>
          ))}
        </Fold>
      )}
      <Fold title="Delivery & returns">
        {!piece.out && <Pin />}
        <p>Free, insured and gift-boxed, in 3–5 working days.</p>
        <p>COD available on most pincodes. {percent(PREPAID_RATE)} off prepaid orders. Prices include GST.</p>
        <p>{RETURNS}: tell us within 7 days if a piece is faulty or its size is wrong. We repair it, replace it or give store credit.</p>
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

/** What one customer wrote: the stars, the words, and what was bought. */
const Review = ({ of, short }: { of: Words; /** Only the first thing she says; a tap shows the rest of it. No sentence is ever cut. */ short?: boolean }) => {
  const [all, setAll] = useState(!short);
  const first = of.text.match(/^.*?[.!?](?=\s)/)?.[0] ?? of.text;
  const by = (
    <span className="ca-review__by">
      <Stars value={of.stars} size={12} />
      <span className="ca-sr">{of.stars} out of 5. </span>
      Verified buyer
    </span>
  );
  if (!short || first === of.text)
    return (
      <div className="ca-review">
        {by}
        <p>{unparted(of.text)}</p>
      </div>
    );
  return (
    <button type="button" className="ca-review" aria-expanded={all} onClick={() => setAll(!all)}>
      {by}
      <span>{unparted(all ? of.text : first)}</span>
      <Sign />
    </button>
  );
};

const FEW = 3; // so many of them stand there when the line is opened; the others come when she asks for more

/** What customers say: the shop's rating and their own photographs. Their words stand in a line that opens, three of them at first. */
export const Said = ({ said, show }: { said: Words[]; /** She has asked for them. */ show?: boolean }) => {
  const [every, setEvery] = useState(false);
  const words = useRef<HTMLDivElement>(null);
  useEffect(() => {
    /* The button she pressed is gone: whoever goes by keys goes on at the first of the new ones. */
    if (every) words.current?.querySelectorAll<HTMLElement>(".ca-review")[FEW]?.focus({ preventScroll: true });
  }, [every]);
  const [open, setOpen] = useState<{ photo: string; of: Words } | null>(null);
  const ask = useCallback((on: boolean) => !on && setOpen(null), []);
  const { requestClose } = useBackToClose("caSent", !!open, ask);
  const photos = said.flatMap((of) => (of.photos ?? []).map((photo) => ({ photo, of }))).sort((a, b) => Number(!!a.of.late) - Number(!!b.of.late));
  return (
    <section className="ca-said" aria-label="Reviews">
      <h2 className="ca-h">Reviews</h2>
      <p className="ca-said__of">
        <Stars value={SHOP_RATING} /> {SHOP_RATING}
        <span className="ca-sr"> out of 5, trusted by {clientsLabel} clients</span>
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
      <div ref={words} className="ca-know">
        <Fold title="Read reviews" show={show}>
          {(every ? said : said.slice(0, FEW)).map((r) => (
            <Review key={r.text.slice(0, 40)} of={r} short />
          ))}
          {!every && said.length > FEW && (
            <button type="button" className="ca-link ca-said__more" onClick={() => setEvery(true)}>
              Read more reviews
            </button>
          )}
        </Fold>
      </div>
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
      <a className="ca-link" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
        Instagram
      </a>
    </p>
  </footer>
);
