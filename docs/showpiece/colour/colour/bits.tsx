import type { CSSProperties, ImgHTMLAttributes, ReactNode } from "react";
import { INK, IVORY } from "./film";
import Roll from "./Roll";
import { rupees } from "./sums";
import type { Piece } from "./types";

/** The two colours of anything that stands on a piece's field. */
export const fieldOf = (p: Piece) => ({ "--field": p.field, "--on": p.light ? INK : IVORY, "--off": p.light ? IVORY : INK }) as CSSProperties;

/* The shop's serif joins I and S into one sign that reads as another letter, so it is kept apart where it matters. */
export const Big = ({ children, className = "", as: As = "span" }: { children: ReactNode; className?: string; as?: "span" | "h2" | "p" | "b" }) => <As className={`cl-big ${className}`}>{children}</As>;

/* The serif has no rupee sign. This one is drawn in its strokes: the hairline of its F, the bowl and the leg of its R. */
const Rupee = () => (
  <svg className="cl-rupee" viewBox="0 0 1080 1429" aria-hidden="true">
    <path transform="matrix(1 0 0 -1 0 1429)" d="M40 1429H962L984 1300H963Q940 1406 782 1406H672Q843 1322 857 1102H982V1077H858Q851 740 451 716L911 96Q965 24 1061 22V0H631V22Q757 26 707 92L243 716V738H321Q705 738 708 1077H40V1102H707Q697 1406 321 1406H40Z" />
  </svg>
);
/* How wide the serif's figures are, in ems. */
const FIGURE = [0.639, 0.328, 0.64, 0.637, 0.621, 0.625, 0.641, 0.511, 0.632, 0.639];
/* And its letters, A to Z. */
const LETTER = [0.613, 0.62, 0.616, 0.656, 0.547, 0.51, 0.637, 0.688, 0.269, 0.358, 0.581, 0.479, 0.792, 0.619, 0.729, 0.557, 0.729, 0.613, 0.612, 0.539, 0.661, 0.631, 0.932, 0.645, 0.626, 0.489];
/** How wide a line of capitals is, in ems. */
export const wideOf = (text: string) => [...text.normalize("NFD").replace(/[\u0300-\u036f\u200c]/g, "").toUpperCase()].reduce((n, c) => n + (c >= "A" && c <= "Z" ? LETTER[c.charCodeAt(0) - 65] : c >= "0" && c <= "9" ? FIGURE[+c] : 0.331), 0);
const wide = (figures: string) => [...figures].reduce((n, c) => n + (c === "," ? 0.159 : FIGURE[+c]), 0);
/** What it all comes to under the MRP, as a headline: "₹2,419 less". Its figures turn as the sum grows. */
export const Less = ({ value }: { value: number }) => {
  const figures = rupees(value).slice(1);
  return (
    <span className="cl-less" style={{ "--wide": (0.55 + wide(figures) + 0.3 + 2.25).toFixed(3) } as CSSProperties}>
      <span className="cl-sr">{rupees(value)} less</span>
      <span aria-hidden="true">
        <Rupee />
        {[...figures].map((c, i) => {
          const fromEnd = figures.length - i;
          return c === "," ? (
            <span key={`s${fromEnd}`}>,</span>
          ) : (
            <span key={fromEnd} className="cl-less__d" style={{ width: `${FIGURE[+c]}em` }}>
              <span style={{ transform: `translateY(${-c * 10}%)`, transitionDelay: `${(fromEnd - 1) * 40}ms`, animationDelay: `${(fromEnd - 1) * 40}ms` }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <i key={d}>{d}</i>
                ))}
              </span>
            </span>
          );
        })}
        <span className="cl-less__w">Less</span>
      </span>
    </span>
  );
};

/** A photo that fades in once it can be drawn, and says so. One that did not come is asked for again, five times, after longer and longer pauses. */
export const Pic = ({ onIn, className = "", alt = "", ...rest }: ImgHTMLAttributes<HTMLImageElement> & { onIn?: () => void }) => (
  <img
    {...rest}
    alt={alt}
    className={`cl-pic ${className}`}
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
        if (!el.dataset.in) {
          el.dataset.in = "";
          onIn?.();
        }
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

/** The whole piece on its own colour. A necklace photographed without its ends hangs: in its picture the chain goes out softly at the top. */
export const Cut = ({ piece, className = "", ...rest }: { piece: Piece } & ImgHTMLAttributes<HTMLImageElement>) => (
  <span className="cl-cut" data-run={piece.whole.run}>
    <Pic {...rest} className={className} src={piece.whole.src} />
  </span>
);

export const Plus = ({ on = false, size = 20 }: { on?: boolean; size?: number }) => (
  <svg className="cl-plus" data-on={on || undefined} viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
    <path d="M10 2.5v15M2.5 10h15" />
    <path className="cl-plus__tick" d="M3.5 10.6l4.3 4.3 8.7-9.4" />
  </svg>
);
export const Cross = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path d="M4 4l12 12M16 4L4 16" />
  </svg>
);

const STAR = "M8 .9l2.1 4.9 5.3.5-4 3.5 1.2 5.2L8 12.2 3.4 15l1.2-5.2-4-3.5 5.3-.5z";
/** Five stars, filled as far as the rating goes and no further. */
export const Stars = ({ value, size = 17 }: { value: number; size?: number }) => {
  const row = (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={STAR} transform={`translate(${i * 19})`} />
      ))}
    </>
  );
  /* The filled part ends inside the star it belongs to: 4.5 is four and a half. */
  const to = Math.floor(value) * 19 + (value % 1) * 16;
  return (
    <svg className="cl-stars" viewBox="0 0 92 16" width={(92 / 16) * size} height={size} aria-hidden="true">
      <g opacity=".32">{row}</g>
      <svg width={to} height="16" viewBox={`0 0 ${to} 16`}>
        {row}
      </svg>
    </svg>
  );
};

const LINKS = [0, 1, 2, 3, 4, 5, 6, 7];
/** Said in full, or in short on the narrowest screens. */
export const Name = ({ long, short }: { long: string; short?: string }) => (
  <>
    <span className="cl-long">{long}</span>
    {short && <span className="cl-short">{short}</span>}
  </>
);

/** The free chain, as far as it is earned: eight of its links, one for every eighth of what makes it free, and its ring at the end of them. Each link turns to gold whole, one after the other. */
export const Links = ({ src, ring, part }: { src: string; ring: string; part: number }) => (
  <span className="cl-links" aria-hidden="true">
    <span className="cl-links__row">
      <span className="cl-links__all">
        {LINKS.map((i) => (
          <img key={i} src={src} alt="" draggable={false} />
        ))}
      </span>
      {LINKS.map((i) => (
        <i key={i} data-on={part * 8 > i + 0.999 || undefined} data-last={(i < 7 && part * 8 <= i + 1.999) || undefined} style={{ "--i": i } as CSSProperties}>
          <img src={src} alt="" draggable={false} />
        </i>
      ))}
    </span>
    <img className="cl-links__ring" src={ring} alt="" draggable={false} />
  </span>
);

/** Fetches photos one after the other, so none of them is in the way of what is on the screen. */
export const fetchInTurn = (sources: (string | undefined)[], alive: () => boolean) =>
  (async () => {
    for (const src of sources) {
      if (!alive()) return;
      if (!src) continue;
      const photo = new Image();
      photo.src = src;
      await photo.decode().catch(() => {});
    }
  })();

/** A size as it is said where there is little room. */
export const sizeOf = (p: Piece) => (p.size ?? p.fits)?.split(",")[0].replace(/ wrists$/, "");
/** Its name on one line, and what comes under it: "Crystal Baguette Bracelet, silver" leaves its metal to the second. */
export const linesOf = (p: Piece) => {
  const [name, metal] = p.name.split(", ");
  const size = p.size ?? p.fits;
  const under = metal ? [metal[0].toUpperCase() + metal.slice(1), size?.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())].filter(Boolean).join(", ") : size;
  return { name, under };
};

/** The button that puts a piece on her or in the bag, and on it the one number there is: what the total grows by. A tick once it is there. */
export const Take = ({ on = false, adds }: { on?: boolean; adds: number }) => (
  <span className="cl-take" data-on={on || undefined} aria-hidden="true">
    <span>
      <Plus size={15} />
      <Roll value={adds} />
    </span>
    <Plus on={on} size={20} />
  </span>
);

/** What a piece came to when it was put in, with whatever offer it brought in it. Next to it its MRP, or its own price where it has none. `roll`: its digits turn when it changes. */
export const Price = ({ now, piece, many = 1, roll = false }: { now: number; piece: Pick<Piece, "price" | "was">; many?: number; roll?: boolean }) => {
  const was = Math.max(piece.price, piece.was ?? 0) * many;
  return (
    <>
      {roll ? <Roll value={now} /> : rupees(now)}
      {was > now && (
        <s>
          <span className="cl-sr">{piece.was ? "MRP " : "instead of "}</span>
          {rupees(was)}
        </s>
      )}
    </>
  );
};

/** A piece's word on one line. */
export const oneLine = (word: string) => word.replace("|", word.startsWith("Two") ? " " : "");

/** A heading whose words change one by one: a word that stays does not move, a new one rises from behind the line. */
export const Say = ({ children: text }: { children: string }) => (
  <span className="cl-say">
    {text.split(" ").map((word, i) => (
      <span key={i} className="cl-say__w">
        <span key={word} style={{ animationDelay: `${i * 50}ms` }}>
          {word}
        </span>
      </span>
    ))}
  </span>
);
