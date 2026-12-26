import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { Big, fieldOf, oneLine, Pic, Say, Stars, wideOf } from "./bits";
import { calm, clamp } from "./film";
import { Wrap, type Others } from "./Fit";
import Pin, { dayFor, usePin } from "./Pin";
import type { Spot } from "./Stones";
import { rupees } from "./sums";
import type { Piece } from "./types";

export type Words = { text: string; on: string; when: string; stars: number };
/** Where a question goes: the link that opens the chat, and the number to read. */
export type Asks = { href: string; number: string };

/** Follows how far an element has come up the screen, 0 to 1, with a short glide: from where its top is seen, over so many screens, or until all of it stands above the bar at the foot. */
const useRise = (draw: (p: number, box: HTMLElement) => void, from = 0.95, over: number | "whole" = 0.8) => {
  const ref = useRef<HTMLElement>(null);
  const fn = useRef(draw);
  fn.current = draw;
  useEffect(() => {
    const el = ref.current!;
    const quiet = calm();
    let raf = 0;
    let now = -1;
    let last = 0;
    const where = () => {
      const r = el.getBoundingClientRect();
      return quiet ? 1 : clamp((innerHeight * from - r.top) / (over === "whole" ? innerHeight * (from - 1) + r.height + 84 : innerHeight * over));
    };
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
      { threshold: 0.3 },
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
  [0.2, 0.65, 2.9],
  [0.41, 0.58, 2.6],
  [0.525, 0.5, 2.36],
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
    const n = String(Math.max(1, Math.round(count * clamp(p * 1.02))));
    if (figure.current!.textContent !== n) figure.current!.textContent = n;
    el.toggleAttribute("data-on", p > 0);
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

/* What there is to know about its parts, each beside a line to the part itself. The lines are drawn once the piece lies on its ruler. */
const Pins = ({ piece }: { piece: Piece }) => (
  <ul className="cl-pins" style={{ width: `calc(var(--cm) * ${piece.real!.cm})`, aspectRatio: `1 / ${piece.whole.ar}` }}>
    {piece.pins!.map(({ at: [x, y], go, by, to, say }, i) => (
      <li key={say} data-go={go} data-to={to} style={{ "--x": x, "--y": y, "--by": `${by}px`, "--i": i, "--cms": piece.real!.cm } as CSSProperties}>
        <i aria-hidden="true" />
        <span>{say}</span>
      </li>
    ))}
  </ul>
);

/* The piece on a ruler, about as large on a phone as it is in the hand. */
const Real = ({ piece, slim, wide, asks, onOpen }: { piece: Piece; asks: Asks; onOpen: (piece: Piece) => void } & Others) => {
  const real = piece.real!;
  const jewel = useRef<HTMLDivElement>(null);
  const marks = useRef<HTMLOListElement>(null);
  const ref = useRise((p, el) => {
    /* A figure that the edge of the screen would cut is left out. */
    [...marks.current!.children].forEach((li) => ((li as HTMLElement).style.visibility = (li as HTMLElement).offsetLeft + 26 > el.clientWidth ? "hidden" : ""));
    const k = 1 - (1 - clamp(p / 0.8)) ** 3;
    jewel.current!.style.transform = `translate3d(0,${((1 - k) * -46).toFixed(1)}px,0) scale(${(1 + (1 - k) * 0.9).toFixed(4)})`;
    jewel.current!.style.opacity = String(clamp(p / 0.3));
    if (p > 0.66) el.dataset.lies = "";
  }, 0.9, 0.62);
  return (
    <section ref={ref} className="cl-real" aria-label={`${real.figure.toLowerCase()} ${real.of}. ${real.say}`}>
      <p className="cl-real__figure" aria-hidden="true">
        <Big>{real.figure}</Big>
        <small>{real.of}</small>
      </p>
      <div className="cl-ruler" style={{ "--room": `${piece.room ?? 0}px` } as CSSProperties}>
        <div ref={jewel} data-run={piece.whole.run} aria-hidden="true" style={{ width: `calc(var(--cm) * ${real.cm})` }}>
          <Pic src={piece.whole.src} loading="lazy" style={{ aspectRatio: `1 / ${piece.whole.ar}` }} />
        </div>
        {piece.pins && <Pins piece={piece} />}
        <ol ref={marks} aria-hidden="true">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ol>
      </div>
      <p className="cl-real__say">
        {real.say}
        {real.over ? "" : " On most phones this is about its real size."}
      </p>
      {piece.check && <Wrap piece={piece} slim={slim} wide={wide} asks={asks} onOpen={onOpen} />}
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

/* What customers wrote, one at a time, large enough to be read. */
const Reviews = ({ said }: { said: Words[] }) => {
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const go = (by: number) => {
    const el = rail.current!;
    el.scrollTo({ left: (at + by) * el.clientWidth, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  return (
    <>
      <ul ref={rail} tabIndex={0} aria-label="What customers wrote, swipe for more" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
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
    </>
  );
};

/* How large the shop's rating stands across her photo, and how high its figures are, in widths of the photo. */
const SIZE = 0.64;
const CAP = SIZE * 0.71;
/*
  The shop's rating, as wide as the screen, goes past behind the jewel she
  wears. Under it what customers wrote, the most fitting first.
*/
const Said = ({ piece, said, onPhoto }: { piece: Piece; said: Words[]; onPhoto: (at: number, from: Spot) => void }) => {
  /* A second photo of her, where there is one. */
  const her = piece.her2 ?? piece.her;
  const { place, light } = piece;
  const [x0, y0, x1, y1] = her.gem.box;
  const figure = useRef<HTMLSpanElement>(null);
  /* An earring hangs into the figures from above. A necklace, a bracelet and a ring lie across the middle of them. */
  const mid = her.fy * her.ar + (place === "ear" ? CAP * 0.42 : 0);
  /* The photo ends a little under them. */
  const high = Math.min(her.ar, mid + CAP / 2 + 0.17);
  const top = Math.min(mid - CAP / 2, high - CAP - 0.05);
  const ref = useRise((p) => (figure.current!.style.transform = `translate3d(0,${((0.6 - p) * 44).toFixed(2)}%,0)`), 1, 1.35);
  const at = Math.max(0, (piece.photos ?? []).findIndex((p) => (piece.her2 ? p.of === "worn" && !p.her : p.her)));
  return (
    <section ref={ref} className="cl-said" aria-label="What customers say" style={{ "--high": high, "--wall": light ? "color-mix(in srgb, var(--field) 74%, #4a3a2c)" : "var(--field)" } as CSSProperties}>
      <button type="button" className="cl-said__her" onClick={(e) => onPhoto(at, spotOf(e))} aria-label={`${piece.name}, worn. Open the photograph`}>
        <Pic src={her.on} loading="lazy" style={{ aspectRatio: `1 / ${her.ar}` }} />
        <span className="cl-said__rate" style={{ top: `${(top / high) * 100}%`, height: `${(CAP / high) * 100}%` }} aria-hidden="true">
          <span ref={figure}>
            <Big>{String(SHOP_RATING)}</Big>
          </span>
        </span>
        <span className="cl-said__jewel" style={{ left: `${x0 * 100}%`, width: `${(x1 - x0) * 100}%`, top: `${((y0 * her.ar) / high) * 100}%`, height: `${(((y1 - y0) * her.ar) / high) * 100}%` }}>
          <Pic src={her.gem.src} loading="lazy" />
        </span>
      </button>
      <p className="cl-said__score">
        <Stars value={SHOP_RATING} size={18} />
        <span>
          <span className="cl-sr">{SHOP_RATING}: </span>
          The shop, out of 5. Trusted by {clientsLabel}
        </span>
      </p>
      <Reviews said={said} />
    </section>
  );
};

type Opens = (at: number, from: Spot) => void;
/** The spot she touched, or the middle of the screen when a key was pressed. */
const spotOf = (e: { clientX: number; clientY: number }): Spot => ({ x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 });
/** Which of its photographs this is. */
const photoOf = (piece: Piece, of: "worn" | "close" | "still") => Math.max(0, (piece.photos ?? []).findIndex((p) => p.of === of));

/* When it comes: the whole piece on the block it was photographed on, all in the page's colour, and the day rising behind it. A full pincode turns the days into the date. */
const Comes = ({ piece, onPhoto }: { piece: Piece; onPhoto: Opens }) => {
  const day = dayFor(usePin());
  const when = day ? `By ${day.by.toLocaleDateString("en-IN", { day: "numeric", month: "short" }).replace("Sept", "Sep")}` : "3-5 days";
  const { src, over, near, deep, box } = piece.stand!;
  const [x0, y0, x1, y1] = box;
  const word = useRef<HTMLSpanElement>(null);
  const ref = useRise((p) => (word.current!.style.transform = `translate3d(0,${((1 - p) ** 1.8 * 0.98).toFixed(4)}em,0)`), 0.92, 0.74);
  return (
    <section ref={ref} className="cl-post" aria-label="When it comes">
      <div className="cl-post__in" style={{ "--wide": wideOf(when).toFixed(2), "--near": near, "--deep": deep, "--x0": x0, "--y0": y0, "--x1": x1, "--y1": y1 } as CSSProperties}>
        <div className="cl-post__set">
          <span className="cl-post__photo" aria-hidden="true">
            <Pic src={src} loading="lazy" style={{ top: `calc(var(--photo) * ${-over})` }} />
          </span>
          <span ref={word} className="cl-post__word">
            <Big as="b">
              <Say>{when}</Say>
            </Big>
          </span>
          <span className="cl-post__photo" aria-hidden="true">
            <Pic src={piece.whole.src} loading="lazy" style={{ left: `${x0 * 100}%`, width: `${(x1 - x0) * 100}%`, top: `calc(var(--photo) * ${y0})`, aspectRatio: `1 / ${piece.whole.ar}` }} />
          </span>
          <button type="button" onClick={(e) => onPhoto(photoOf(piece, "still"), spotOf(e))} aria-label={`${piece.name}. Open the photograph`} />
        </div>
        {/* Both sentences lie in one place, as high as the longer one: nothing moves while she types. */}
        <div className="cl-post__say">
          <p data-on={!day || undefined} aria-hidden={!!day}>
            Working days, all across India. Free, insured, <span>gift-boxed</span>. Cash on delivery on most pincodes, or online for an extra 5% off.
          </p>
          <p data-on={!!day || undefined} aria-hidden={!day}>
            Free, insured, <span>gift-boxed</span>. Pay online for an extra 5% off.
          </p>
        </div>
        <Pin told />
      </div>
    </section>
  );
};

/* How long it is answered for: its close-up, the years standing behind its upper edge and the days behind its lower one. Both come out from behind it. */
const Keeps = ({ piece, onPhoto }: { piece: Piece; onPhoto: Opens }) => {
  const { near, x, y, tilt, up, down } = piece.close!;
  const { src, ar, ground } = piece.jewel!;
  const years = useRef<HTMLSpanElement>(null);
  const days = useRef<HTMLSpanElement>(null);
  const ref = useRise(
    (p) => {
      years.current!.style.transform = `translate3d(0,${((1 - clamp((p - 0.12) / 0.62)) ** 1.8 * 1.05).toFixed(4)}em,0)`;
      days.current!.style.transform = `translate3d(0,${((1 - clamp((p - 0.6) / 0.4)) ** 1.8 * -1.05).toFixed(4)}em,0)`;
    },
    0.96,
    "whole",
  );
  return (
    <section ref={ref} className="cl-keep" aria-label="How long it is answered for">
      <div className="cl-keep__in" style={{ "--near": near, "--x": x, "--y": y * ar, "--up": up, "--down": down } as CSSProperties}>
        <p>{piece.coat} The plating is assured for</p>
        <div className="cl-keep__set">
          <span className="cl-keep__photo" aria-hidden="true" style={{ transformOrigin: `${x * 100}% ${y * 100}%`, transform: tilt ? `rotate(${tilt}deg)` : undefined, aspectRatio: `1 / ${ar}` }}>
            {ground && <Pic src={ground.src} loading="lazy" style={{ left: `${ground.box[0] * 100}%`, top: `${ground.box[1] * 100}%`, width: `${(ground.box[2] - ground.box[0]) * 100}%`, height: `${(ground.box[3] - ground.box[1]) * 100}%` }} />}
          </span>
          <span ref={years} className="cl-keep__up">
            <Big as="b">3 years</Big>
          </span>
          <span ref={days} className="cl-keep__down">
            <Big as="b">7 days</Big>
          </span>
          <span className="cl-keep__photo" aria-hidden="true" style={{ transformOrigin: `${x * 100}% ${y * 100}%`, transform: tilt ? `rotate(${tilt}deg)` : undefined, aspectRatio: `1 / ${ar}` }}>
            <Pic src={src} loading="lazy" style={{ left: 0, top: 0, width: "100%", height: "100%" }} />
          </span>
          <button type="button" onClick={(e) => onPhoto(photoOf(piece, "close"), spotOf(e))} aria-label={`${piece.name}, close up. Open the photograph`} />
        </div>
        <p>
          to tell us it arrived faulty. We repair it, replace it or give store credit.
          {piece.size && " A wrong size is not covered."}
        </p>
      </div>
    </section>
  );
};

/* What is left to look up: its photographs as the shop took them, somebody to ask, and every detail. */
const More = ({ piece, asks, asked, onPhoto }: { piece: Piece; asks: Asks; asked: ReactNode; onPhoto: Opens }) => (
  <section className="cl-know" aria-label="More about it">
    {piece.photos && piece.small && (
      <button type="button" className="cl-know__row" onClick={(e) => onPhoto(0, spotOf(e))}>
        {piece.photos.length} photographs
        <Pic src={piece.small} loading="lazy" style={{ aspectRatio: piece.photos.length }} />
      </button>
    )}
    <a className="cl-know__row" href={asks.href} target="_blank" rel="noopener noreferrer">
      Ask us on WhatsApp
      <u>{asks.number}</u>
    </a>
    {asked}
    <Fold title="Every detail, and care">
      {piece.about && (
        <p>
          {piece.blurb} {piece.about}
        </p>
      )}
      <dl className="cl-facts">
        {[...(piece.details ?? []).filter((d) => !/^PVD vs/.test(d)), ...(piece.care ? [`Care: ${piece.care}`] : [])].map((d) => {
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
  </section>
);

/* Another piece as its own page opens: its name across the whole band and the jewel through the name. The two pass each other while the band comes up the screen, and stand still where it is read. */
const Way = ({ piece: p, left, note, onOpen }: { piece: Piece; left: boolean; note?: string; onOpen: (piece: Piece, band: HTMLElement) => void }) => {
  const box = useRef<HTMLButtonElement>(null);
  const { ar, run } = p.whole;
  const word = p.family ?? oneLine(p.word!);
  /* The letter at the jewel's own end of the name stands before it, the others behind. */
  const last = [...word.replace(/\u200c/g, "")].at(left ? 0 : -1)!;
  const cut = ((left ? 1 - wideOf(last) / wideOf(word) : wideOf(last) / wideOf(word)) * 100).toFixed(2);
  /* All of them weigh about the same on the page, whatever their shape. */
  const wide = Math.min(0.78, Math.sqrt((run ? 0.3 : 0.215) / ar), (run ? 0.62 : 0.5) / ar);
  const ref = useRise(
    (k) => {
      const far = (1 - k) * (left ? -1 : 1);
      const [behind, jewel, before] = box.current!.children as unknown as HTMLElement[];
      jewel.style.transform = `translate3d(${(far * 52).toFixed(2)}%,0,0) rotate(${(far * (run ? 0 : 10)).toFixed(2)}deg)`;
      behind.style.transform = before.style.transform = `translate3d(${(far * -11).toFixed(2)}%,0,0)`;
    },
    1.04,
    "whole",
  );
  return (
    <li ref={ref as RefObject<HTMLLIElement>}>
      <button ref={box} type="button" className="cl-way" data-left={left || undefined} data-run={run} style={{ ...fieldOf(p), "--wide": wideOf(word).toFixed(2), "--jewel": wide.toFixed(3) } as CSSProperties} onClick={(e) => onOpen(p, e.currentTarget)}>
        <span className="cl-way__name" aria-hidden="true">
          <Big>{word}</Big>
        </span>
        <span className="cl-way__jewel">
          <Pic src={p.whole.src} loading="lazy" style={{ aspectRatio: `1 / ${ar}` }} />
        </span>
        <span className="cl-way__name" aria-hidden="true" style={{ clipPath: left ? `inset(-20% ${cut}% -20% -20%)` : `inset(-20% -20% -20% ${(100 - +cut).toFixed(2)}%)` }}>
          <Big>{word}</Big>
        </span>
        <span className="cl-way__say">
          <b>{p.name}</b>
          <span>{note ?? rupees(p.price)}</span>
        </span>
      </button>
    </li>
  );
};

/*
  Below the film the page keeps the piece's own colour to its end: its stones,
  counted along the real thing; how large it is, and what its parts are; the day
  it comes, behind the whole piece; the shop's rating across her photo and what
  customers wrote; how long it is answered for, at both ends of its close-up;
  and the names of others to go on to.
*/
const Story = ({ piece, said, more, held, asks, slim, wide, onOpen, onPhoto, asked, children }: {
  piece: Piece;
  /** What customers wrote, the most fitting first. */
  said: Words[];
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
    {piece.stand && <Comes piece={piece} onPhoto={onPhoto} />}
    <Said key={piece.handle} piece={piece} said={said} onPhoto={onPhoto} />
    {piece.close && <Keeps piece={piece} onPhoto={onPhoto} />}
    <More piece={piece} asks={asks} asked={asked} onPhoto={onPhoto} />
    <section aria-label="More pieces">
      <ul className="cl-ways">
        {more.map((p, i) => (
          <Way key={p.handle} piece={p} left={i % 2 === 1} onOpen={onOpen} note={held.has(p.handle) ? "In your bag" : undefined} />
        ))}
      </ul>
    </section>
    {children}
  </>
);

export default Story;
