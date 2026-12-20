import { useEffect, useRef, type CSSProperties } from "react";
import { percent, rupees } from "@/components/clean";
import Gem from "@/components/look/Gem";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { ladderHeadline, pieceAtRung } from "@/lib/promo";
import { STACK_SETTINGS, chainShort, offerAtSetting, stackLines, type StackMark } from "@/lib/showBag";
import { sparkle } from "@/lib/showMotion";

/*
  PREVIEW ONLY (look "c", lib/look.ts). The offer as a row of settings, in the
  bag and on a piece's page:

      ◆━━━━━━━━━◆━━━━━━━━━◇┄┄┄┄┄┄┄┄┄◇
                 10% off    20% off    Free chain
                 with 2     with 3     ₹1,032 to go

  One setting for each piece up to the richest step, then one for the gift.
  A piece in the bag sets a stone in its own colour (lib/showBag `lineMark`:
  a cut stone, a band of its metal, a pearl), so the row is the bag itself,
  not a meter beside it. The line between the pieces is solid; the last
  stretch, to the gift, is dotted, because the gift is earned by the bag's
  total and not by a count of pieces.

  On a piece's page the piece being looked at waits in the next open setting
  (`ghost`), small and pale, and each step says what this piece would cost
  there. It is set for real only by the bag. The first setting earns nothing,
  so in the bag it has no words (the sheet's own title counts the pieces);
  on a page it names what stands in it: this piece and its price, or the bag.

  Nothing is priced here. The steps are promo.ts's, the gift giftOffer.ts's,
  and the figures are handed in by the bag or the page, which work them out
  with the checkout's own resolver.
*/
type Props = {
  /** The first pieces in the bag, one mark each, in the order they went in. */
  units: StackMark[];
  /** Pieces in the bag. */
  totalItems: number;
  /** The bag's total after its one discount. */
  goodsTotal: number;
  /** The free chain is earned. */
  chain: boolean;
  /** The rate the bag has now: for the sentence a screen reader is told. */
  rate: number;
  /** The bag says how far the gift is; the page says the rule. */
  place: "bag" | "page";
  /** A piece's page: this piece, waiting in the next open setting. */
  ghost?: StackMark | null;
  /** A piece's page: this piece's price, for what it costs at each step. */
  price?: number;
  /** A pre-order choice earns no step: the row steps back. */
  muted?: boolean;
};

const pieces = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;

const ShowStack = ({ units, totalItems, goodsTotal, chain, rate, place, ghost = null, price, muted = false }: Props) => {
  const earnedChain = chain && !muted;
  const { filled, pieces: drawn, toGift } = stackLines(muted ? 0 : totalItems, goodsTotal, earnedChain);
  const short = chainShort(goodsTotal);
  /* The first step still ahead: its words are the ones in ink. */
  const ahead = Array.from({ length: STACK_SETTINGS }, (_, i) => i + 1).find((n) => offerAtSetting(n) && totalItems < n) ?? null;

  /* A step earned a moment ago throws a few sparks, in its piece's colour;
     never on arrival. */
  const trackRef = useRef<HTMLDivElement>(null);
  const before = useRef<{ filled: number; chain: boolean } | null>(null);
  useEffect(() => {
    const was = before.current;
    before.current = { filled, chain: earnedChain };
    if (!was) return;
    const sets = trackRef.current?.querySelectorAll<HTMLElement>("[data-setting]");
    if (!sets) return;
    let later = 0;
    if (earnedChain && !was.chain) {
      later = window.setTimeout(() => sparkle(sets[sets.length - 1] ?? null, ["#FFBDA8", "#D98C73", "#C99A4C"]), 460);
    } else if (filled > was.filled && offerAtSetting(filled)) {
      const mark = units[filled - 1];
      later = window.setTimeout(() => sparkle(sets[filled - 1] ?? null, mark ? [mark.fill, mark.tone.deep, "#C99A4C"] : ["#5F8279", "#99B4AF", "#C99A4C"]), 460);
    }
    return () => window.clearTimeout(later);
    // The marks are read when a step is earned; a new array each render must not replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filled, earnedChain]);

  const said = muted
    ? ""
    : [ladderHeadline(totalItems, rate), earnedChain ? "Free chain earned" : totalItems > 0 ? `${rupees(short)} more for the free chain` : ""].filter(Boolean).join(". ");

  return (
    <div className="sp-stack" data-stack={place} data-muted={muted ? "" : undefined}>
      <div
        ref={trackRef}
        className="sp-stack__track"
        aria-hidden="true"
        style={{ ["--cut" as string]: (STACK_SETTINGS - 1) / STACK_SETTINGS, ["--p" as string]: drawn, ["--q" as string]: toGift } as CSSProperties}
      >
        <span className="sp-stack__line" />
        <span className="sp-stack__fill" />
        <span className="sp-stack__run" />
        {Array.from({ length: STACK_SETTINGS }, (_, i) => {
          const mark = i < filled ? units[i] ?? null : null;
          const waits = !muted && !mark && ghost && i === filled ? ghost : null;
          return (
            <span
              key={i}
              className="sp-stack__set"
              data-setting=""
              data-state={mark ? "set" : waits ? "wait" : "open"}
              style={{ ["--x" as string]: i / STACK_SETTINGS, ["--i" as string]: i, ...(waits ? { ["--o" as string]: waits.tone.deep } : null) } as CSSProperties}
            >
              {mark ? <Gem key="set" kind={mark.kind} fill={mark.fill} /> : waits ? <Gem key="wait" kind={waits.kind} fill={waits.fill} size={14} /> : null}
            </span>
          );
        })}
        <span className="sp-stack__set" data-setting="" data-gift="" data-state={earnedChain ? "set" : "open"} style={{ ["--x" as string]: 1, ["--i" as string]: STACK_SETTINGS } as CSSProperties}>
          {earnedChain ? <Gem kind="stone" fill="#FFBDA8" /> : null}
        </span>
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
            head = `${percent(offer.rate)} off`;
            note = place === "page" && price !== undefined && !muted ? `${rupees(pieceAtRung(price, offer))} with ${n}` : `with ${pieces(n)}`;
          } else if (place === "page" && waiting && price !== undefined) {
            head = "This piece";
            note = rupees(price);
          } else {
            head = n === 1 ? "Your bag" : pieces(n);
            note = n === 1 ? (totalItems > 0 ? pieces(totalItems) : "empty") : "";
          }
          return (
            <li key={n} data-state={state} data-edge={i === 0 ? "start" : undefined} style={{ ["--x" as string]: i / STACK_SETTINGS } as CSSProperties}>
              <b>{head}</b>
              <span>{note}</span>
              {earned && <span className="nc-sr">, earned in your bag</span>}
            </li>
          );
        })}
        <li data-gift="" data-state={earnedChain ? "earned" : "later"} style={{ ["--x" as string]: 1 } as CSSProperties}>
          <b>
            Free chain<span className="nc-sr">, the Toggle Link Chain</span>
          </b>
          <span>{earnedChain ? "Earned" : place === "bag" && totalItems > 0 && !muted ? `${rupees(short)} to go` : `on ${rupees(CHAIN_GIFT.minimum)}+`}</span>
        </li>
      </ol>
      {/* The bag as one sentence, told when it changes. */}
      {place === "bag" && (
        <p className="nc-sr" role="status">
          {said}
        </p>
      )}
    </div>
  );
};

export default ShowStack;
