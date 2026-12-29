import { useEffect, useState, type AnchorHTMLAttributes, type CSSProperties, type ImgHTMLAttributes } from "react";
import { rupees } from "./sums";
import type { Asks, Option, Piece, Whole } from "./types";

/** Several photographs may stand under one another in one file: "file.webp#top,tall,high" is the part that begins at `top`, `tall` high, of `high` in all, counted in widths. */
export const partOf = (src?: string) => {
  const [file, at] = (src ?? "").split("#");
  if (!at) return { file: src };
  const [top, tall, high, more] = at.split(",").map(Number);
  /* Four numbers: a cut-out on a sheet of them; from the left, from the top, its width and height in shares of the sheet. */
  if (more !== undefined) return { file, cut: [top, tall, high, more] as const };
  return { file, tall, style: { aspectRatio: `1 / ${tall}`, objectFit: "cover", objectPosition: `50% ${((top / (high - tall)) * 100).toFixed(4)}%` } as CSSProperties };
};

/** A photo that fades in once it can be drawn. One that did not come is asked for again, five times, after longer and longer pauses. */
export const Pic = ({ onIn, className = "", alt = "", src, style, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { onIn?: () => void }) => {
  const part = partOf(src);
  return (
  <img
    {...rest}
    src={part.file}
    style={{ ...style, ...part.style }}
    alt={alt}
    className={`ca-pic ${className}`}
    decoding="async"
    draggable={false}
    ref={(el) => {
      if (el && !el.dataset.in && el.complete && el.naturalWidth) {
        el.dataset.in = "at once";
        onIn?.();
      }
    }}
    onLoad={(e) => {
      const el = e.currentTarget;
      if (el.dataset.in) return;
      const show = () => {
        if (el.dataset.in) return;
        el.dataset.in = "";
        onIn?.();
      };
      el.decode().then(show, show);
    }}
    onError={(e) => {
      const el = e.currentTarget;
      const again = Number(el.dataset.again ?? 0);
      if (again > 4) return;
      el.dataset.again = String(again + 1);
      window.setTimeout(() => (el.src = el.src), 1500 * 2 ** again);
    }}
  />
  );
};

/** The piece alone, out of a larger photo of it on white. What is round it there (its shadow) goes on over the edge. */
const Alone = ({ whole: { ar, box, src, thumb }, small, ...rest }: { whole: Whole; small?: boolean } & ImgHTMLAttributes<HTMLImageElement>) => {
  const [x, y, w] = box!;
  return (
    <span className="ca-alone" style={{ "--ar": ar } as CSSProperties}>
      <Pic {...rest} src={small ? thumb : src} style={{ width: `${100 / w}%`, left: `${(-x / w) * 100}%`, top: `${(-y / w / ar) * 100}%` }} />
    </span>
  );
};

/** The whole piece on white, inside a margin. One photographed without its ends goes out softly at the top. */
export const Cut = ({ piece, small, className = "", ...rest }: { piece: Piece; small?: boolean } & ImgHTMLAttributes<HTMLImageElement>) => {
  const whole = (small && piece.small) || piece.whole;
  return (
    <span className={`ca-cut ${className}`} style={{ "--ar": whole.ar } as CSSProperties} data-run={whole.run} data-wide={(whole.run && whole.ar < 0.8) || undefined}>
      {whole.box ? <Alone {...rest} whole={whole} small={small} /> : <Pic {...rest} src={small ? whole.thumb : whole.src} />}
    </span>
  );
};

const CM = [1, 2, 3, 4, 5, 6, 7, 8];
/** The piece standing on a ruler, about as large on a phone as it is in the hand, in the middle if there is room at its sides; the ruler begins where it does and ends with the next whole centimetre. And, if asked for, what there is to know about its parts, each beside a line to the part itself. */
export const Ruler = ({ piece, pins }: { piece: Piece; pins?: boolean }) => {
  const { cm, of } = piece.real!;
  const whole = of ?? piece.whole;
  return (
  <div className="ca-ruler" style={{ "--room": `${(pins && piece.room) || 0}px`, "--cms": cm, "--tall": whole.ar, "--end": Math.ceil(cm!) } as CSSProperties}>
    <div data-run={whole.run} data-own={of ? of.soft ?? "" : undefined} aria-hidden="true">
      {whole.box ? <Alone whole={whole} loading={pins ? "lazy" : undefined} /> : <Pic src={whole.src} loading={pins ? "lazy" : undefined} style={{ aspectRatio: `1 / ${whole.ar}` }} />}
    </div>
    {pins && piece.pins && (
      <ul className="ca-pins" style={{ aspectRatio: `1 / ${whole.ar}` }}>
        {piece.pins.map(({ at: [x, y], go, by, to, say }) => (
          <li key={say} data-go={go} data-to={to} style={{ "--x": x, "--y": y, "--by": `${by}px` } as CSSProperties}>
            <i aria-hidden="true" />
            <span>{say}</span>
          </li>
        ))}
      </ul>
    )}
    <ol aria-hidden="true">
      {CM.filter((n) => n <= Math.ceil(cm!)).map((n) => (
        <li key={n} style={{ "--n": n } as CSSProperties}>
          {n}
        </li>
      ))}
    </ol>
  </div>
  );
};
/** Wider than most phones are: then it stands there a little smaller than it is, and is not said to be life size. */
export const tooWide = (piece: Piece) => piece.real!.cm! > 6.5;

export const Cross = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path d="M4 4l12 12M16 4L4 16" />
  </svg>
);
/** A box to tick, square as everything here. */
export const Tick = ({ on }: { on: boolean }) => (
  <svg className="ca-tick" data-on={on || undefined} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path d="M1.5 1.5h17v17h-17z" />
    <path d="M5.4 10.3l3.2 3.2 6-6.6" />
  </svg>
);
/** Opens what lies under a line, and closes it: a plus that loses its upright stroke. */
export const Sign = () => (
  <svg className="ca-sign" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
    <path d="M3 10h14" />
    <path d="M10 3v14" />
  </svg>
);
export const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 28 14" width="28" height="14" aria-hidden="true">
    <path d={back ? "M27 7H2M7.5 1.5L2 7l5.5 5.5" : "M1 7h25M20.5 1.5L26 7l-5.5 5.5"} />
  </svg>
);

const STAR = "M8 .9l2.1 4.9 5.3.5-4 3.5 1.2 5.2L8 12.2 3.4 15l1.2-5.2-4-3.5 5.3-.5z";
/** Five stars, filled as far as the rating goes and no further: 4.5 is four and a half. */
export const Stars = ({ value, size = 14 }: { value: number; size?: number }) => {
  const row = [0, 1, 2, 3, 4].map((i) => <path key={i} d={STAR} transform={`translate(${i * 19})`} />);
  const to = Math.floor(value) * 19 + (value % 1) * 16;
  return (
    <svg className="ca-stars" viewBox="0 0 92 16" width={(92 / 16) * size} height={size} aria-hidden="true">
      <g opacity=".22">{row}</g>
      <svg width={to} height="16" viewBox={`0 0 ${to} 16`}>
        {row}
      </svg>
    </svg>
  );
};

/** What it costs, and next to it its MRP, if the shop gives one. */
export const Price = ({ piece, many = 1, off }: { piece: Pick<Piece, "price" | "was">; many?: number; /** And how much less that is. */ off?: boolean }) => (
  <>
    {rupees(piece.price * many)}
    {!!piece.was && piece.was > piece.price && (
      <s>
        <span className="ca-sr">MRP </span>
        {rupees(piece.was * many)}
      </s>
    )}
    {off && !!piece.was && piece.was > piece.price && <em>{Math.round((1 - piece.price / piece.was) * 100)}% off</em>}
  </>
);

/** A customer's own words, with "all-day" never parted over two lines. */
export const unparted = (s: string) => s.replace(/-/g, "-\u2060");

/** For the middle of a line. */
export const lower = (s?: string) => s?.replace(/^(?!Indian\b)[A-Z](?=[a-z]|\s[a-z])/, (c) => c.toLowerCase());
/** Its name on one line, and what comes under it: "Crystal Baguette Bracelet, silver" leaves its metal to the second, and two earrings are a pair. */
export const linesOf = (p: Piece) => {
  const [name, metal] = p.name.split(", ");
  const size = p.chosen && /US \d/.test(p.chosen) ? undefined : inIndia((p.size ?? p.fits)?.split(", ").slice(0, 2).join(", "));
  const first = p.chosen ?? p.tone ?? (p.pair && "A pair");
  return { name, metal, under: first ? [first, lower(size)].filter(Boolean).join(", ") : size?.replace(/^[a-z]/, (c) => c.toUpperCase()) };
};

/** Fetches photos one after the other, so none of them is in the way of what is on the screen. */
export const fetchInTurn = async (sources: (string | undefined)[], alive: () => boolean) => {
  for (const src of sources) {
    if (!alive()) return;
    if (!src) continue;
    const photo = new Image();
    photo.src = partOf(src).file!;
    await photo.decode().catch(() => {});
  }
};

/** The last one whose photograph can be drawn: until the next one is there the one before stays. */
export const useDrawn = <T,>(next: T, src: string | undefined): T => {
  const [drawn, setDrawn] = useState(next);
  useEffect(() => {
    let on = true;
    const photo = new Image();
    photo.src = partOf(src).file ?? "";
    const show = () => on && setDrawn(next);
    photo.decode().then(show, show);
    return () => {
      on = false;
    };
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps
  return drawn;
};

/** Her with the piece in the colour or metal chosen, where there is a picture of that. */
export const herIn = (her: Piece["her"], o?: Option): Piece["her"] =>
  !o?.her
    ? her
    : { ...her, on: o.her.on, near: o.her.near, in: o.her.in, fx: o.her.fx ?? her.fx, fy: o.her.fy ?? her.fy, lay: o.her.lay ?? her.lay };
/** The piece as it was chosen: a line of its own in the bag, with its own photo. */
export const chosenOf = (piece: Piece, picks: (string | undefined)[]): Piece => {
  if (!piece.choice) return piece;
  const said = picks.filter(Boolean) as string[];
  const as = piece.choice.map((c, i) => c.of.find((o) => o.say === picks[i]));
  const seen = as.find((o) => o?.whole);
  return { ...piece, her: herIn(piece.her, as.find((o) => o?.her)), handle: said.length ? `${piece.handle}~${said.join(" / ")}` : piece.handle, of: piece.handle, chosen: said.join(", "), whole: seen?.whole ?? piece.whole, small: seen?.whole ? undefined : piece.small, choice: undefined };
};
/** Whether this can be had, with what has been chosen of the others. */
export const canBe = (piece: Piece, picks: (string | undefined)[], at: number, say: string) => {
  const c = piece.choice!;
  if (c[at].of.find((o) => o.say === say)?.out) return false;
  if (!piece.ok) return true;
  return piece.ok.some((k) => k.split(" / ").every((part, i) => (i === at ? part === say : !picks[i] || part === picks[i])));
};
/** The colour or metal a piece was looked at in, in the shop: its page and its choice begin with it. */
const wanted = new Map<string, string>();
export const want = (piece: Piece, say: string) => void wanted.set(piece.handle, say);
/** And which one that was. */
export const wantedOf = (piece: Piece) => wanted.get(piece.handle);
/** Its colours or metals, where the shop has a photograph of more than one. */
export const looksOf = (piece: Piece) => piece.choice?.find((c) => c.name !== "Size" && c.of.filter((o) => o.tile).length > 1)?.of;
/** A ring in one size: a wrong one stays with her. */
export const sizedOf = (piece: Piece) => piece.sized || /US \d/.test(piece.chosen ?? "");
/** How wide a ring of a US size is across the inside, in millimetres. */
export const INSIDE: Record<string, string> = { "US 5": "15.7", "US 6": "16.5", "US 7": "17.3", "US 8": "18.1", "US 9": "18.9" };
/** The same sizes as they are counted in India: how far round the inside, in millimetres, less forty. The shop says so of its US 6. */
export const INDIAN: Record<string, string> = { "US 5": "9", "US 6": "12", "US 7": "14", "US 8": "17", "US 9": "19" };
/** "US 5 to 9", with the Indian sizes behind it. */
export const indian = (s: string) => (/indian/i.test(s) ? s : s.replace(/US (\d) to (?:US )?(\d)/, (all, a, b) => `${all} (Indian ${INDIAN[`US ${a}`]} to ${INDIAN[`US ${b}`]})`));
/** In the sizes her own jeweller counts in, where there is room for one kind only: "Indian 9 to 19" for "US 5 to 9". */
export const inIndia = <T extends string | undefined>(s: T) => s?.replace(/US (\d) to (?:US )?(\d)/, (_, a, b) => `Indian ${INDIAN[`US ${a}`]} to ${INDIAN[`US ${b}`]}`) as T;
/** What was chosen, in plain words: the shop calls a green stone "Emerald", and it is a zirconia. */
export const plainly = (piece: Piece, chosen: string, tone?: string) =>
  tone && /^(Ruby|Emerald|Amethyst)/.test(chosen) && /zirconia/i.test(piece.made ?? "") ? chosen.replace(/^\w+/, (w) => `${w.toLowerCase()} ${tone} zirconia`) : chosen;
/** What is chosen to begin with: what she has seen it in, or the first colour there is, one with a photograph if possible, never a size. */
export const firstPicks = (piece: Piece) =>
  (piece.choice ?? []).map((c, i) => {
    if (c.name === "Size") return undefined;
    const there = c.of.filter((o) => !o.out && canBe(piece, [], i, o.say));
    const seen = wanted.get(piece.handle);
    return (there.find((o) => o.say === seen) ?? there.find((o) => o.whole && roomy(piece, i, o.say)) ?? there.find((o) => o.whole) ?? there[0] ?? c.of[0]).say;
  });
/** In this colour there is more than one last size to choose from. */
export const roomy = (piece: Piece, at: number, say: string) => !piece.ok || !piece.choice!.some((c) => c.name === "Size") || piece.ok.filter((k) => k.split(" / ")[at] === say).length > 1;
/** The piece as it goes into the bag with one tap, or nothing, if there is still something to choose. */
export const ready = (piece: Piece): Piece | null => {
  if (!piece.choice) return piece;
  const picks = firstPicks(piece);
  return picks.every((p, i) => !!p && canBe(piece, [], i, p)) ? chosenOf(piece, picks) : null;
};
/** What is in the bag, as the shop looks for it: a piece by its handle, one of several colours or metals with that behind it. */
export const heldOf = (lines: { piece: Piece }[]) =>
  new Set(lines.flatMap(({ piece: p }) => {
    if (!p.of) return [p.handle];
    const say = p.chosen?.split(", ")[0] ?? "";
    return [p.handle, /^US \d/.test(say) ? p.of : `${p.of}~${say}`];
  }));
/** Whether it is in there, in the colour it is looked at in. */
export const holds = (held: Set<string> | undefined, piece: Piece, look?: string) => {
  if (!held) return false;
  const say = look ?? (piece.choice?.some((c) => c.name !== "Size") ? firstPicks(piece).find((_, i) => piece.choice![i].name !== "Size") : undefined);
  return held.has(piece.handle) || (!!say && held.has(`${piece.handle}~${say}`));
};

/** A way to one of the shop's own pages. From elsewhere it opens beside this one; in the shop it goes there without loading everything anew. */
export const Own = ({ asks, to, ...rest }: { asks: Asks; to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a
    {...rest}
    href={`${asks.home ?? ""}${to}`}
    {...(asks.home ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    onClick={(e) => {
      if (!asks.go || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      asks.go(to);
    }}
  />
);
