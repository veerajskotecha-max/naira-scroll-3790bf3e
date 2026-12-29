import { useEffect, useState, type AnchorHTMLAttributes, type CSSProperties, type ImgHTMLAttributes } from "react";
import { recolouredOf } from "@/data/recoloured";
import { rupees } from "./sums";
import type { Asks, Option, Piece, Whole } from "./types";

/** How high a photograph is may stand behind its name, in its widths: "file.webp#1.25". Its room is kept with that before it is there. Several may also stand under one another in one file: "file.webp#top,tall,high" is the part that begins at `top`, `tall` high, of `high` in all. */
export const partOf = (src?: string) => {
  const [file, at] = (src ?? "").split("#");
  if (!at) return { file: src };
  if (!at.includes(",")) return { file, tall: Number(at), style: { aspectRatio: `1 / ${at}`, objectFit: "cover" } as CSSProperties };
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
    /* Where the page is only drawn once more (shop/Saved.tsx), it is there in the same moment. */
    decoding={document.documentElement.dataset.still === undefined ? "async" : "sync"}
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
      window.setTimeout(() => (el.src = el.src), 1500 * 2 ** again); // eslint-disable-line no-self-assign -- it is asked for once more
    }}
  />
  );
};

/* How far the photo goes on round the piece, in widths of the piece, going out on the way: enough for its shadow, and never so far that its white lies over what stands beside it. */
const ROUND = 0.07;
const out = (way: string, of: number) => `linear-gradient(${way}transparent, #000 ${(ROUND / of) * 100}%, #000 ${100 - (ROUND / of) * 100}%, transparent)`;

/** The piece alone, out of a larger photo of it on white, with a little of what is round it there: its shadow. */
const Alone = ({ whole: { ar, box, src, thumb }, small, ...rest }: { whole: Whole; small?: boolean } & ImgHTMLAttributes<HTMLImageElement>) => {
  const [x, y, w] = box!;
  const wide = 1 + 2 * ROUND;
  const high = ar + 2 * ROUND;
  const mask = `${out("90deg, ", wide)}, ${out("", high)}`;
  return (
    <span className="ca-alone" style={{ "--ar": ar } as CSSProperties}>
      <span style={{ inset: `${(-ROUND / ar) * 100}% ${-ROUND * 100}%`, WebkitMaskImage: mask, maskImage: mask }}>
        <Pic {...rest} src={small ? thumb : src} style={{ width: `${100 / w / wide}%`, left: `${((ROUND - x / w) / wide) * 100}%`, top: `${((ROUND - y / w) / high) * 100}%` }} />
      </span>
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

/** On a photograph taken in one colour and coloured to show another: it says so, and, where it is looked at large, what it was photographed in. */
export const Recoloured = ({ src, large }: { src?: string; large?: boolean }) => {
  const as = recolouredOf(src);
  return as ? <span className="ca-made">{large ? `Photographed in ${as[0].toLowerCase()}, recoloured to ${as[1].toLowerCase()}` : "Recoloured photo"}</span> : null;
};
/** The same for one who hears the page: behind the name of the photograph. */
export const andRecoloured = (src?: string) => (recolouredOf(src) ? ", a recoloured photo" : "");

const CM = [1, 2, 3, 4, 5, 6, 7, 8];
/** The piece standing on a ruler, about as large on a phone as it is in the hand, in the middle if there is room at its sides; the ruler begins where it does and ends with the next whole centimetre. */
export const Ruler = ({ piece, lazy }: { piece: Piece; /** It stands further down the page. */ lazy?: boolean }) => {
  const { cm, of } = piece.real!;
  const whole = of ?? piece.whole;
  const loading = lazy ? "lazy" : undefined;
  return (
    <div className="ca-ruler" style={{ "--cms": cm, "--tall": whole.ar, "--end": Math.ceil(cm!) } as CSSProperties}>
      <div data-run={whole.run} data-own={of ? of.soft ?? "" : undefined} aria-hidden="true">
        {whole.box ? <Alone whole={whole} loading={loading} /> : <Pic src={whole.src} loading={loading} style={{ aspectRatio: `1 / ${whole.ar}` }} />}
      </div>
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

/** Whether a photograph shows another colour or metal than she has chosen: then it says which. */
export const inOther = (piece: Piece, colour: string | undefined, say: string) => !!colour && !!piece.choice?.some((c) => c.of.some((o) => o.say !== colour && say.toLowerCase().endsWith(`, in ${o.say.toLowerCase()}`)));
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
  const offer = piece.offers?.[said.join(" / ")];
  return { ...piece, ...(offer && { variantId: offer.id, price: offer.price, was: offer.was }), her: herIn(piece.her, as.find((o) => o?.her)), handle: said.length ? `${piece.handle}~${said.join(" / ")}` : piece.handle, of: piece.handle, chosen: said.join(", "), whole: seen?.whole ?? piece.whole, small: seen?.whole ? undefined : piece.small, choice: undefined };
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
export const want = (piece: { handle: string }, say: string) => void wanted.set(piece.handle, say);
/** And which one that was. */
export const wantedOf = (piece: Piece) => wanted.get(piece.handle);
/** Its colours or metals, where the shop has a photograph of more than one. */
export const looksOf = (piece: Piece) => piece.choice?.find((c) => c.name !== "Size" && c.of.filter((o) => o.tile).length > 1)?.of;
/** A ring in one size: a wrong one stays with her. */
export const sizedOf = (piece: Piece) => piece.sized || /US \d/.test(piece.chosen ?? "");
/** How wide a ring of a US size is across the inside, in millimetres. */
export const INSIDE: Record<string, string> = { "US 4": "14.9", "US 5": "15.7", "US 6": "16.5", "US 7": "17.3", "US 8": "18.1", "US 9": "18.9", "US 10": "19.8", "US 11": "20.6" };
/** The same sizes as they are counted in India: how far round the inside, in millimetres, less forty. The shop says so of its US 6. */
export const INDIAN: Record<string, string> = { "US 4": "7", "US 5": "9", "US 6": "12", "US 7": "14", "US 8": "17", "US 9": "19", "US 10": "22", "US 11": "25" };
const FROM_TO = /US (\d+) to (?:US )?(\d+)/;
const known = (...sizes: string[]) => sizes.every((s) => INDIAN[`US ${s}`]);
/** "US 5 to 9", with the Indian sizes behind it. */
export const indian = (s: string) => (/indian/i.test(s) ? s : s.replace(FROM_TO, (all, a, b) => (known(a, b) ? `${all} (Indian ${INDIAN[`US ${a}`]} to ${INDIAN[`US ${b}`]})` : all)));
/** In the sizes her own jeweller counts in, where there is room for one kind only: "Indian 9 to 19" for "US 5 to 9". */
export const inIndia = <T extends string | undefined>(s: T) => s?.replace(FROM_TO, (all, a, b) => (known(a, b) ? `Indian ${INDIAN[`US ${a}`]} to ${INDIAN[`US ${b}`]}` : all)) as T;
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
/** What its page opens in: the colour it was asked for or looked at in, also if that is sold out. The button says so then. */
export const openPicks = (piece: Piece) => {
  const seen = wanted.get(piece.handle);
  return firstPicks(piece).map((p, i) => (piece.choice![i].name !== "Size" && piece.choice![i].of.some((o) => o.say === seen) ? seen : p));
};
/** In this colour there is more than one last size to choose from. */
export const roomy = (piece: Piece, at: number, say: string) => !piece.ok || !piece.choice!.some((c) => c.name === "Size") || piece.ok.filter((k) => k.split(" / ")[at] === say).length > 1;
/** The piece as it goes into the bag with one tap, or nothing, if there is still something to choose. */
export const ready = (piece: Piece): Piece | null => {
  if (!piece.choice) return piece;
  const picks = firstPicks(piece);
  return picks.every((p, i) => !!p && canBe(piece, [], i, p)) ? chosenOf(piece, picks) : null;
};
/** A piece that comes in several colours or metals, photographed in this one. */
export const inLook = (piece: Piece, say?: string, asked?: boolean): Piece => {
  const o = say ? looksOf(piece)?.find((x) => x.say === say) : undefined;
  /* She wears another one there: not what was asked for. */
  return o?.tile ? { ...piece, tile: { piece: o.tile, list: o.list, on: o.her?.on ?? (!asked || !piece.her.in || piece.her.in === say ? piece.tile?.on : undefined) } } : piece;
};
/** A piece as one tap would put it into the bag: in its first colour that can be had. */
export const asPut = (piece: Piece): Piece => {
  const looks = looksOf(piece);
  return looks ? inLook(piece, firstPicks(piece).find((s) => looks.some((o) => o.say === s))) : piece;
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

/** The page of a piece, in this colour or metal. */
export const pageOf = (piece: Piece, say?: string) => piece.to ?? `/jewellery/${piece.of ?? piece.handle}${say ? `?colour=${encodeURIComponent(say.toLowerCase())}` : ""}`;
/** The page of a kind of pieces. */
export const listOf = (kind: string) => (/^(Rings|Earrings|Necklaces|Bracelets)$/.test(kind) ? `/jewellery/collections/${kind.toLowerCase()}` : "/jewellery");
/** A way on in the shop. It is a link, so it can be opened beside this page or be sent to someone; a plain tap goes there without loading everything anew. */
export const To = ({ to, onGo, ...rest }: { to: string; onGo: () => void } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a
    {...rest}
    data-to=""
    href={to}
    onClick={(e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onGo();
    }}
  />
);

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
