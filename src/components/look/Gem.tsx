import { useState, type CSSProperties } from "react";
import type { ToneMaterial } from "@/lib/tone";

/*
  PREVIEW ONLY (look "c", lib/look.ts). One colour mark (gem.css): a small
  square photograph of the real stone or metal, cut from the piece's own
  product photo (lib/stonePhoto.ts). Nothing is drawn. Where there is no
  photograph, or it does not load, the mark is a plain square of the colour.

  "all" is four of the shop's swatches in one square: every colour.

  It is a picture beside words that already say the colour, so it is hidden
  from a screen reader.
*/
type Props = {
  /** What the colour is made of (kept for the page's own styles and tests). */
  kind: ToneMaterial | "all";
  /** The colour, shown until the photograph arrives and if it never does. */
  fill?: string;
  /** The photograph: the stone or the metal itself, cut square. */
  photo?: string;
  /** Its size in px: 26 (the colour row), 18 to 20 (cards, chips) or 12 (a tag). */
  size?: number;
  /** The choice made: a fine line of ink stands clear of it. */
  on?: boolean;
  className?: string;
  style?: CSSProperties;
};

const Gem = ({ kind, fill, photo, size = 20, on = false, className = "", style }: Props) => {
  /* A photograph that fails is forgotten for this address only. */
  const [failed, setFailed] = useState<string | null>(null);
  const shown = photo && failed !== photo ? photo : undefined;
  return (
    <span
      aria-hidden="true"
      className={`gm ${className}`.trim()}
      data-kind={kind}
      data-photo={shown ? "" : undefined}
      data-on={on ? "" : undefined}
      style={{ ...(fill ? { ["--g" as string]: fill } : null), ...(size !== 20 ? { ["--gs" as string]: `${size}px` } : null), ...style }}
    >
      {shown ? <img src={shown} alt="" width={size} height={size} loading="lazy" decoding="async" draggable={false} onError={() => setFailed(shown)} /> : null}
    </span>
  );
};

export default Gem;
