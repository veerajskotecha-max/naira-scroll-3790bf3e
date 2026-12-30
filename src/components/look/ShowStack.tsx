import type { CSSProperties } from "react";
import { percent, rupees } from "@/components/clean";
import Gem from "@/components/look/Gem";
import { offerNow } from "@/lib/theOffer";
import { ladderHeadline, pieceAtRung } from "@/lib/promo";
import { STACK_SETTINGS, offerAtSetting, stackLines, type StackMark } from "@/lib/showBag";

/*
  Look "c", "Showpiece" (lib/look.ts). The offer as a row of settings, in the
  bag and on a piece's page:

      ◆━━━━━━━━━━━━━━━━━━━◇
      This piece          50% off
      ₹899                with 2 pieces

  One setting for each piece up to the richest step (lib/theOffer: two). A
  piece in the bag fills a setting with a photograph of its own stone or
  metal (lib/showBag `lineMark`, lib/stonePhoto), so the row is the bag
  itself, not a meter beside it.

  On a piece's page the piece being looked at waits in the next open setting
  (`ghost`), small and pale, and each step says what this piece would cost
  there. It is set for real only by the bag. The first setting earns nothing,
  so in the bag it has no words (the sheet's own title counts the pieces);
  on a page it names what stands in it: this piece and its price, or the bag.

  Nothing is priced here. The steps are promo.ts's, and the figures are
  handed in by the bag or the page, which work them out with the checkout's
  own resolver.
*/
type Props = {
  /** The first pieces in the bag, one mark each, in the order they went in. */
  units: StackMark[];
  /** Pieces in the bag. */
  totalItems: number;
  /** The rate the bag has now: for the sentence a screen reader is told. */
  rate: number;
  place: "bag" | "page";
  /** A piece's page: this piece, waiting in the next open setting. */
  ghost?: StackMark | null;
  /** A piece's page: this piece's price, for what it costs at each step. */
  price?: number;
  /** A pre-order choice earns no step: the row steps back. */
  muted?: boolean;
};

const pieces = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;

/* Where a setting stands on the line: the first at its beginning, the last at its end. */
const at = (i: number) => (STACK_SETTINGS > 1 ? i / (STACK_SETTINGS - 1) : 0);

const ShowStack = ({ units, totalItems, rate, place, ghost = null, price, muted = false }: Props) => {
  const { filled, pieces: drawn } = stackLines(muted ? 0 : totalItems);
  /* The first step still ahead: its words are the ones in ink. */
  const ahead = Array.from({ length: STACK_SETTINGS }, (_, i) => i + 1).find((n) => offerAtSetting(n) && totalItems < n) ?? null;

  return (
    <div className="sp-stack" data-stack={place} data-muted={muted ? "" : undefined}>
      <div className="sp-stack__track" aria-hidden="true" style={{ ["--p" as string]: drawn } as CSSProperties}>
        <span className="sp-stack__line" />
        <span className="sp-stack__fill" />
        {Array.from({ length: STACK_SETTINGS }, (_, i) => {
          const mark = i < filled ? units[i] ?? null : null;
          const waits = !muted && !mark && ghost && i === filled ? ghost : null;
          return (
            <span
              key={i}
              className="sp-stack__set"
              data-setting=""
              data-state={mark ? "set" : waits ? "wait" : "open"}
              style={{ ["--x" as string]: at(i), ["--i" as string]: i, ...(waits ? { ["--o" as string]: waits.tone.deep } : null) } as CSSProperties}
            >
              {mark ? <Gem key="set" kind={mark.kind} fill={mark.fill} photo={mark.photo} /> : waits ? <Gem key="wait" kind={waits.kind} fill={waits.fill} photo={waits.photo} size={14} /> : null}
            </span>
          );
        })}
      </div>
      <ol className="sp-stack__steps">
        {Array.from({ length: STACK_SETTINGS }, (_, i) => {
          const n = i + 1;
          const offer = offerAtSetting(n);
          const earned = !muted && Boolean(offer) && totalItems >= n;
          const waiting = !muted && Boolean(ghost) && i === filled && !units[i];
          /* The bag's title already counts its pieces, right above the row. */
          if (!offer && place === "bag") return null;
          /* "here" is where the bag (or this piece) stands; "next" is the
             one step to look at, and the only one in bold. */
          const state = earned ? "earned" : muted ? "later" : n === ahead ? "next" : !offer && (filled > i || waiting) ? "here" : "later";
          let head: string;
          let note: string;
          if (offer) {
            head = offerNow(n);
            note = place === "page" && price !== undefined && !muted ? `${rupees(pieceAtRung(price, offer))} with ${n}` : `with ${pieces(n)}`;
          } else if (place === "page" && waiting && price !== undefined) {
            head = "This piece";
            note = rupees(price);
          } else {
            head = n === 1 ? "Your bag" : pieces(n);
            note = n === 1 ? (totalItems > 0 ? pieces(totalItems) : "empty") : "";
          }
          return (
            <li key={n} data-state={state} data-edge={i === 0 ? "start" : n === STACK_SETTINGS ? "end" : undefined} style={{ ["--x" as string]: at(i) } as CSSProperties}>
              <b>{head}</b>
              <span>{note}</span>
              {earned && <span className="nc-sr">, earned in your bag</span>}
            </li>
          );
        })}
      </ol>
      {/* The bag as one sentence, told when it changes. */}
      {place === "bag" && (
        <p className="nc-sr" role="status">
          {muted ? "" : ladderHeadline(totalItems, rate)}
        </p>
      )}
    </div>
  );
};

export default ShowStack;
