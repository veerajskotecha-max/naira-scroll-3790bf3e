import type { CSSProperties } from "react";
import type { ToneMaterial } from "@/lib/tone";

/*
  PREVIEW ONLY (look "c", lib/look.ts). One colour mark (gem.css), drawn as
  the thing it stands for: a metal is a polished band, a pearl is a pearl,
  every other colour is a cut stone (lib/tone.ts `materialOf`), and "all" is
  a stone in line with no colour. The shape says what kind of colour it is
  before the colour does.

  It is a picture beside words that already say the colour, so it is hidden
  from a screen reader.
*/
type Props = {
  kind: ToneMaterial | "all";
  /** The colour; left out for "all". */
  fill?: string;
  /** Its size in px: 20 (the colour row), 14 (cards, chips: one row of
      facets) or 8 (a tag, a label: no facets). */
  size?: number;
  /** The choice made: a fine bezel is drawn round it. */
  on?: boolean;
  className?: string;
  style?: CSSProperties;
};

const Gem = ({ kind, fill, size = 20, on = false, className = "", style }: Props) => (
  <span
    aria-hidden="true"
    className={`gm ${className}`.trim()}
    data-kind={kind}
    data-fine={size < 16 && size > 10 ? "" : undefined}
    data-tiny={size <= 10 ? "" : undefined}
    data-on={on ? "" : undefined}
    style={{ ...(fill ? { ["--g" as string]: fill } : null), ...(size !== 20 ? { ["--gs" as string]: `${size}px` } : null), ...style }}
  >
    <i />
  </span>
);

export default Gem;
