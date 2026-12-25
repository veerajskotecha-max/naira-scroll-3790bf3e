import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { Big, Cut, fieldOf, Pic, Price, Say, Stars, wideOf } from "./bits";
import { calm, clamp } from "./film";
import { PhotoRow } from "./Photos";
import Pin, { dayFor, usePin } from "./Pin";
import type { Spot } from "./Stones";
import type { Piece } from "./types";

export type Said = { text: string; on: string; when: string; stars: number };
/** Where a question goes: the link that opens the chat, and the number to read. */
export type Asks = { href: string; number: string };

/** Follows how far an element has come up the screen, 0 to 1, with a short glide. */
const useRise = (draw: (p: number, box: HTMLElement) => void, from = 0.95, over = 0.8) => {
  const ref = useRef<HTMLElement>(null);
  const fn = useRef(draw);
  fn.current = draw;
  useEffect(() => {
    const el = ref.current!;
    const quiet = calm();
    let raf = 0;
    let now = -1;
    let last = 0;
    const where = () => (quiet ? 1 : clamp((innerHeight * from - el.getBoundingClientRect().top) / (innerHeight * over)));
    const tick = (t: number) => {
      const to = where();
      /* The first frame may carry a time from before it was asked for. */
      const dt = Math.min(64, Math.max(4, t - last));
      last = t;
      const was = now;
      now = now < 0 || quiet || Math.abs(to - now) < 0.0004 ? to : now + (to - now) * (1 - Math.exp(-dt / 80));
      if (now !== was) fn.current(now, el);
      raf = now === to ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? (addEventListener("scroll", wake, { passive: true }), wake()) : removeEventListener("scroll", wake)), { rootMargin: "20% 0px" });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      now = -1;
      wake();
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", wake);
      io.disconnect();
      ro.disconnect();
    };
  }, [from, over]);
  return ref;
};

/** Plays once, from 0 to 1, when the element has come well into view, and always to the end. */
const useOnce = (draw: (p: number, box: HTMLElement) => void, ms: number) => {
  const ref = useRef<HTMLElement>(null);
  const fn = useRef(draw);
  fn.current = draw;
  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    let at = calm() ? 1 : 0;
    fn.current(at, el);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || at || raf) return;
        const t0 = performance.now();
        const step = (t: number) => {
          const p = clamp((t - t0) / ms);
          at = 1 - (1 - p) ** 2.4;
          fn.current(at, el);
          raf = p < 1 ? requestAnimationFrame(step) : 0;
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    const ro = new ResizeObserver(() => raf || fn.current(at, el));
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [ms]);
  return ref;
};

/* Where the camera looks on its way along the bracelet, as shares of the photo, and how close it is. */
const WAY: [number, number, number][] = [
  [0.04, 0.66, 3],
  [0.3, 0.66, 2.7],
  [0.62, 0.55, 2.2],
  [0.76, 0.34, 1.6],
  [0.373, 0.5, 1.34],
];
/** One smooth line through all of them. */
const along = (p: number, i: 0 | 1 | 2) => {
  const at = Math.min(WAY.length - 1.0001, p * (WAY.length - 1));
  const n = Math.floor(at);
  const t = at - n;
  const v = (k: number) => WAY[clamp(k, 0, WAY.length - 1)][i];
  const [a, b, c, d] = [v(n - 1), v(n), v(n + 1), v(n + 2)];
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
};

/*
  The camera runs along the real bracelet while its stones are counted, and
  comes to rest where the whole curve is in sight, the number inside it. It
  never stops half way: the number that stays is the true one.
*/
const Count = ({ piece }: { piece: Piece }) => {
  const count = piece.links!;
  const view = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const ref = useOnce((p, el) => {
    const W = el.querySelector<HTMLElement>(".cl-count__view")!.clientWidth;
    const close = Math.max(1, along(p, 2));
    const put = (i: 0 | 1) => clamp(W / 2 - along(p, i) * W * close, W - W * close, 0).toFixed(1);
    view.current!.style.transform = `translate3d(${put(0)}px,${put(1)}px,0) scale(${close.toFixed(4)})`;
    const n = String(Math.round(count * clamp(p * 1.02)));
    if (figure.current!.textContent !== n) figure.current!.textContent = n;
    el.toggleAttribute("data-rest", p > 0.7);
  }, 3200);
  return (
    <section ref={ref} className="cl-count" aria-label={`About ${count} stones in every bracelet`}>
      <div className="cl-count__view" aria-hidden="true">
        <div ref={view} key={piece.key}>
          <Pic src={piece.floor} loading="lazy" />
          <Pic src={piece.jewel!.src} loading="lazy" />
        </div>
      </div>
      <p aria-hidden="true">
        <small>About</small>
        <span ref={figure} className="cl-big">
          {count}
        </span>
        <small>stones in each</small>
      </p>
    </section>
  );
};

/* The piece on a ruler, about as large on a phone as it is in the hand. */
const Real = ({ piece, slim, wide, asks, onOpen }: { piece: Piece; slim?: Piece; wide?: Piece; asks: Asks; onOpen: (piece: Piece) => void }) => {
  const real = piece.real!;
  const others = [...(slim ? [["Slimmer?", slim] as const] : []), ...(wide ? [["Bigger?", wide] as const] : [])];
  const jewel = useRef<HTMLDivElement>(null);
  const marks = useRef<HTMLOListElement>(null);
  const ref = useRise((p, el) => {
    /* A figure that the edge of the screen would cut is left out. */
    [...marks.current!.children].forEach((li) => ((li as HTMLElement).style.visibility = (li as HTMLElement).offsetLeft + 26 > el.clientWidth ? "hidden" : ""));
    const k = 1 - (1 - clamp(p / 0.8)) ** 3;
    jewel.current!.style.transform = `translate3d(0,${((1 - k) * -46).toFixed(1)}px,0) scale(${(1 + (1 - k) * 0.9).toFixed(4)})`;
    jewel.current!.style.opacity = String(clamp(p / 0.3));
  }, 0.9, 0.62);
  return (
    <section ref={ref} className="cl-real" aria-label={`${real.figure.toLowerCase()} ${real.of}. ${real.say}`}>
      <p className="cl-real__figure" aria-hidden="true">
        <Big>{real.figure}</Big>
        <small>{real.of}</small>
      </p>
      <div className="cl-ruler" aria-hidden="true">
        <div ref={jewel} style={{ width: `calc(var(--cm) * ${real.cm})` }}>
          <Pic src={piece.whole.src} loading="lazy" style={{ aspectRatio: `1 / ${piece.whole.ar}` }} />
        </div>
        <ol ref={marks}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ol>
      </div>
      <p className="cl-real__say">
        {real.say}
        {real.over ? "" : " On most phones this is about its real size."}
      </p>
      {piece.measure && (
        <>
          <p className="cl-real__say">{piece.measure}</p>
          <ul className="cl-real__else">
            {others.map(([ask, p]) => (
              <li key={ask}>
                <button type="button" onClick={() => onOpen(p)}>
                  <span>
                    {ask} {p.name.replace(/ Bracelet$/, "")}
                  </span>
                  <small>{p.fits?.split(",")[0].replace(/ wrists$/, "")}</small>
                </button>
              </li>
            ))}
            <li>
              <a href={asks.href} target="_blank" rel="noopener noreferrer">
                <span>Not sure? Ask us</span>
                <small>WhatsApp {asks.number}</small>
              </a>
            </li>
          </ul>
        </>
      )}
    </section>
  );
};

const Fold = ({ title, children }: { title: string; children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="cl-fold" data-open={open || undefined}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {title}
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 10h14" /><path className="cl-fold__bar" d="M10 3v14" /></svg>
        </button>
      </h3>
      <div id={id} className="cl-fold__body" {...(open ? {} : { inert: "" })}>
        <div>{children}</div>
      </div>
    </div>
  );
};

/* What a customer with something like it wrote, before she has to look for it. */
const Quote = ({ r }: { r: Said }) => (
  <figure className="cl-quote">
    <Stars value={r.stars} size={18} />
    <blockquote>{r.text}</blockquote>
    <figcaption>
      <span className="cl-sr">{r.stars} out of 5. </span>
      {r.on}, {r.when}
    </figcaption>
  </figure>
);

/* The questions a first order hangs on, each a line across the page. A full pincode turns the days into the date. */
const Answers = ({ piece, asks, asked }: { piece: Piece; asks: Asks; asked: ReactNode }) => {
  const day = dayFor(usePin());
  const when = day ? `By ${day.by.toLocaleDateString("en-IN", { day: "numeric", month: "short" }).replace("Sept", "Sep")}` : "3-5 days";
  return (
    <section className="cl-know" aria-label="Before you buy">
      <ul className="cl-rows">
        <li style={{ "--wide": wideOf(when).toFixed(2) } as CSSProperties}>
          <Big as="b">
            <Say>{when}</Say>
          </Big>
          <p>{day ? "Free, insured, gift-boxed." : "Working days, all across India. Free, insured, gift-boxed."}</p>
          <Pin />
        </li>
        <li>
          <Big as="b">COD</Big>
          <p>Cash on delivery on most pincodes. Or pay online: extra 5% off.</p>
        </li>
        <li>
          <Big as="b">3 years</Big>
          <p>Assurance on the plating. {piece.coat}</p>
        </li>
        <li>
          <Big as="b">7 days</Big>
          <p>Arrived faulty? Tell us within 7 days. We repair it, replace it or give store credit.</p>
        </li>
      </ul>
      <div className="cl-know__in">
        <Fold title="Size and details">
          {piece.about && (
            <p>
              {piece.blurb} {piece.about}
            </p>
          )}
          <dl className="cl-facts">
            {(piece.details ?? [])
              .filter((d) => !/^PVD vs/.test(d))
              .map((d) => {
                const i = d.indexOf(": ");
                return (
                  <div key={d}>
                    {i > 0 && <dt>{d.slice(0, i)}</dt>}
                    <dd>{i > 0 ? d.slice(i + 2) : d}</dd>
                  </div>
                );
              })}
          </dl>
          {piece.guide && <img className="cl-guide" src={piece.guide} alt={`Size guide for the ${piece.name}`} loading="lazy" decoding="async" />}
        </Fold>
        <Fold title="Care">
          <p>{piece.care}</p>
        </Fold>
        <a className="cl-ask" href={asks.href} target="_blank" rel="noopener noreferrer">
          <span>Ask us on WhatsApp</span>
          <span>{asks.number}</span>
        </a>
        <p className="cl-know__who">Naira Flore, Mumbai. Your size, your pincode, anything.</p>
        {asked}
      </div>
    </section>
  );
};

/* What customers wrote, one at a time, large enough to be read. */
const Reviews = ({ said }: { said: Said[] }) => {
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const go = (by: number) => {
    const el = rail.current!;
    el.scrollTo({ left: (at + by) * el.clientWidth, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  return (
    <section className="cl-said" aria-label="What customers wrote">
      <p className="cl-said__score">
        <Big>{String(SHOP_RATING)}</Big>
        <span>
          <Stars value={SHOP_RATING} />
          The shop, out of 5.
          <br />
          Trusted by {clientsLabel}
        </span>
      </p>
      <ul ref={rail} tabIndex={0} aria-label="Reviews, swipe for more" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {said.map((r) => (
          <li key={r.text.slice(0, 40)}>
            <p>{r.text}</p>
            <small>
              <span className="cl-sr">{r.stars} out of 5. </span>
              {r.on}, {r.when}
            </small>
          </li>
        ))}
      </ul>
      <div className="cl-said__go">
        <button type="button" onClick={() => go(-1)} disabled={at === 0} aria-label="The review before">
          <svg viewBox="0 0 28 14" width="28" height="14" aria-hidden="true"><path d="M27 7H2M7.5 1.5L2 7l5.5 5.5" /></svg>
        </button>
        <span aria-hidden="true">
          {at + 1} / {said.length}
        </span>
        <button type="button" onClick={() => go(1)} disabled={at === said.length - 1} aria-label="The next review">
          <svg viewBox="0 0 28 14" width="28" height="14" aria-hidden="true"><path d="M1 7h25M20.5 1.5L26 7l-5.5 5.5" /></svg>
        </button>
      </div>
    </section>
  );
};

/** One piece on its own colour: a wall of them ends the page, and is the menu. */
export const Tile = ({ piece: p, onOpen, note }: { piece: Piece; onOpen: (piece: Piece, tile: HTMLElement) => void; note?: string }) => (
  <button type="button" className="cl-poster" style={fieldOf(p)} onClick={(e) => onOpen(p, e.currentTarget)}>
    <span className="cl-poster__photo">
      <Cut piece={p} loading="lazy" />
    </span>
    <span className="cl-poster__say">
      <b>{p.name}</b>
      <span>
        {note ?? <Price now={p.price} piece={p} />}
      </span>
    </span>
  </button>
);

/*
  Below the film the page keeps the piece's own colour to its end: its stones,
  counted along the real thing; how large it is; what a customer with one like
  it wrote; the photographs; the answers a first order needs; more of what was
  written; and a wall of other colours to go on to.
*/
const Story = ({ piece, said, more, held, asks, slim, wide, onOpen, onPhoto, asked, children }: {
  piece: Piece;
  /** What customers wrote, the most fitting first. */
  said: Said[];
  more: Piece[];
  held: Set<string>;
  asks: Asks;
  /** For a wrist this one is too large for, and for one it is too small for. */
  slim?: Piece;
  wide?: Piece;
  onOpen: (piece: Piece, tile?: HTMLElement) => void;
  onPhoto: (at: number, from: Spot) => void;
  asked?: ReactNode;
  children?: ReactNode;
}) => (
  <>
    {piece.floor && piece.links && <Count piece={piece} />}
    {piece.real && <Real piece={piece} slim={slim} wide={wide} asks={asks} onOpen={onOpen} />}
    {said[0] && <Quote r={said[0]} />}
    <PhotoRow piece={piece} onOpen={onPhoto} />
    <Answers piece={piece} asks={asks} asked={asked} />
    <Reviews said={said.slice(1)} />
    <section className="cl-wall" aria-label="More pieces">
      <ul>
        {more.map((p) => (
          <li key={p.handle}>
            <Tile piece={p} onOpen={onOpen} note={held.has(p.handle) ? "In your bag" : undefined} />
          </li>
        ))}
      </ul>
    </section>
    {children}
  </>
);

export default Story;
