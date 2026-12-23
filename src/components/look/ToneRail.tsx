import type { CSSProperties } from "react";
import type { JewelPiece } from "@/data/jewellery";
import { TONES, TONE_ORDER, materialOf, toneCounts, type ToneKey } from "@/lib/tone";
import { tonePhoto } from "@/lib/stonePhoto";
import { useStill } from "@/lib/showMotion";
import Gem from "./Gem";

/*
  Look "c", "Showpiece" (lib/look.ts). "Shop by colour": the metals and the
  stone colours the pieces on show really come in, each shown as a photograph
  of itself (lib/stonePhoto: one of the shop's own pieces, cut close) with how
  many pieces it holds. A tap files the grid under that colour and the
  page's own accents take it; a second tap, or "All", lets it go.

  Counted from the catalogue as it is (lib/tone.ts); a colour with fewer than
  three pieces is left off, so a tap never opens a nearly empty shelf. The
  words are colours, never gemstone names: the stones are cubic zirconia.

  The page a shopper lands on opens with the counts it was saved with
  (lib/savedShop), and Shopify's answer replaces them. Reached any other way
  before that answer, the page knows only the few pieces bundled with it: the
  row is there from that first moment all the same, in the colours the shop is
  known for and without counts, so nothing below it moves when the catalogue
  lands and no number is shown that is about to change.
*/
const FEWEST = 3;
const KNOWN_FOR: ReadonlySet<ToneKey> = new Set<ToneKey>(["gold", "silver", "pearl", "green", "red", "pink", "violet", "blue", "black"]);

type Props = {
  pieces: JewelPiece[];
  value: ToneKey | null;
  onChange: (next: ToneKey | null) => void;
  /** The whole catalogue is here, so the pieces can be counted. */
  counted?: boolean;
  /** Until it is: how many pieces each colour held when the page was saved. */
  saved?: Partial<Record<ToneKey, number>>;
  className?: string;
};

const ToneRail = ({ pieces, value, onChange, counted = true, saved, className = "" }: Props) => {
  const tones: Array<{ tone: (typeof TONES)[ToneKey]; count: number | null }> = counted
    ? toneCounts(pieces).filter(({ tone, count }) => count >= FEWEST || tone.key === value)
    : saved
      ? TONE_ORDER.filter((key) => (saved[key] ?? 0) >= FEWEST || key === value).map((key) => ({ tone: TONES[key], count: saved[key] ?? 0 }))
      : TONE_ORDER.filter((key) => KNOWN_FOR.has(key) || key === value).map((key) => ({ tone: TONES[key], count: null }));
  const still = useStill();
  if (tones.length < 2) return null;
  return (
    <div className={`sp-rail ${className}`.trim()} role="group" aria-label="Shop by colour" data-still={still}>
      <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} style={{ ["--i" as string]: 0 }}>
        <Gem kind="all" size={32} on={value === null} />
        <span>All</span>
      </button>
      {tones.map(({ tone, count }, i) => (
        <button
          key={tone.key}
          type="button"
          aria-pressed={value === tone.key}
          aria-label={count === null ? tone.label : `${tone.label}, ${count} ${count === 1 ? "piece" : "pieces"}`}
          onClick={() => onChange(value === tone.key ? null : tone.key)}
          style={{ ["--i" as string]: i + 1 } as CSSProperties}
        >
          <Gem kind={materialOf(tone.key)} fill={tone.fill} photo={tonePhoto(tone.key)} size={32} on={value === tone.key} />
          <span>
            {tone.label}
            <small>{count ?? "\u00a0"}</small>
          </span>
        </button>
      ))}
    </div>
  );
};

export default ToneRail;
