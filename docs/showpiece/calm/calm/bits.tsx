import type { CSSProperties, ImgHTMLAttributes } from "react";
import { rupees } from "./sums";
import type { Piece } from "./types";

/** A photo that fades in once it can be drawn. One that did not come is asked for again, five times, after longer and longer pauses. */
export const Pic = ({ onIn, className = "", alt = "", ...rest }: ImgHTMLAttributes<HTMLImageElement> & { onIn?: () => void }) => (
  <img
    {...rest}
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

/** The whole piece on white, inside a margin. One photographed without its ends goes out softly at the top. */
export const Cut = ({ piece, small, className = "", ...rest }: { piece: Piece; small?: boolean } & ImgHTMLAttributes<HTMLImageElement>) => (
  <span className={`ca-cut ${className}`} style={{ "--ar": piece.whole.ar } as CSSProperties} data-run={piece.whole.run} data-wide={(piece.whole.run && piece.whole.ar < 0.8) || undefined}>
    <Pic {...rest} src={small ? piece.whole.thumb : piece.whole.src} />
  </span>
);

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
export const Price = ({ piece, many = 1 }: { piece: Pick<Piece, "price" | "was">; many?: number }) => (
  <>
    {rupees(piece.price * many)}
    {!!piece.was && piece.was > piece.price && (
      <s>
        <span className="ca-sr">MRP </span>
        {rupees(piece.was * many)}
      </s>
    )}
  </>
);

const lower = (s?: string) => s?.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
/** Its name on one line, and what comes under it: "Crystal Baguette Bracelet, silver" leaves its metal to the second, and two earrings are a pair. */
export const linesOf = (p: Piece) => {
  const [name, metal] = p.name.split(", ");
  const size = (p.size ?? p.fits)?.split(", ").slice(0, 2).join(", ");
  const first = metal ? metal[0].toUpperCase() + metal.slice(1) : p.pair && "A pair";
  return { name, metal, under: first ? [first, lower(size)].filter(Boolean).join(", ") : size };
};

/** Fetches photos one after the other, so none of them is in the way of what is on the screen. */
export const fetchInTurn = async (sources: (string | undefined)[], alive: () => boolean) => {
  for (const src of sources) {
    if (!alive()) return;
    if (!src) continue;
    const photo = new Image();
    photo.src = src;
    await photo.decode().catch(() => {});
  }
};
