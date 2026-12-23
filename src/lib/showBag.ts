import type { JewelPiece, JewelVariant } from "@/data/jewellery";
import { cardCover } from "@/lib/cardCover";
import { colourOption, variantPhoto } from "@/lib/colourCards";
import { DEEP_STOCK, isPreorder, kindOf, matchScore } from "@/lib/pairings";
import { QUANTITY_OFFERS, TOP_QUANTITY_OFFER } from "@/lib/promo";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { pieceMark } from "@/lib/stonePhoto";
import { TONES, markFill, materialOf, toneKeyOf, toneOfValue, type Tone, type ToneMaterial } from "@/lib/tone";
import { choiceNeeded, chosenOf, oneTapVariant } from "@/lib/variants";

/*
  PREVIEW ONLY (look "c", lib/look.ts). What the Showpiece bag and the row of
  stones on a piece's page need to know, and nothing that prices anything:
  every rupee still comes from promo.ts and giftOffer.ts.

    - the mark a bag line is shown with (a photograph of its own stone or metal);
    - the row of settings the offer is drawn on;
    - the pieces offered beside the bag, at any size of bag.

  The live bag's own picker (lib/pairings `bagAddOns`) is left as it is.
*/

/** One mark in the row: what it is made of, its colour, that colour's family,
    and the photograph it is shown as (lib/stonePhoto: the piece's own stone or
    metal, cut close; undefined only for a colour with no swatch on file). */
export type StackMark = { kind: ToneMaterial; fill: string; tone: Tone; photo?: string };

type Line = { id: string; name: string; quantity: number; selectedOptions?: Array<{ name: string; value: string }> };

/* The colour a line was bought in: the piece's own colour choice when the
   catalogue is here, else any choice of the line's that names a colour (a
   size or a month never does). A line that names none ("Size: US 6") carries
   no swatch: a swatch says which colour, and sits beside the word for it. */
export const colourOfLine = (line: Line, piece?: JewelPiece): string | undefined => {
  const chosen = chosenOf(line) as Record<string, string>;
  const option = piece ? colourOption(piece) : undefined;
  if (option && chosen[option.name]) return chosen[option.name];
  return Object.entries(chosen).find(([name, value]) => !/size|length|month/i.test(name) && toneOfValue(value))?.[1];
};

/**
 * The mark of one bag line, read the way the rest of the look reads a piece's
 * colour (lib/tone.ts): the colour it was bought in, a colour word in its
 * name, its Pearl tag, its metal. Before the catalogue arrives the line's own
 * name and choices are all there is, and they are enough for most pieces; a
 * piece that says nothing of its colour is the brand's gold.
 */
export const lineMark = (line: Line, piece?: JewelPiece): StackMark => {
  const value = colourOfLine(line, piece);
  const subject = piece ?? ({ name: line.name, tags: [], options: [] } as unknown as JewelPiece);
  const key = toneKeyOf(subject, value) ?? "gold";
  const kind = materialOf(key);
  /* A coloured stone keeps its listing's own shade (a light amethyst is not
     an amethyst); everything else is the look's one colour for it. */
  const fill = value && toneOfValue(value) === key && kind === "stone" ? markFill(value) : TONES[key].fill;
  return { kind, fill, tone: TONES[key], photo: pieceMark(piece, value, key) };
};

/** How many settings the row has for pieces: one for each piece up to the richest step. */
export const STACK_SETTINGS = TOP_QUANTITY_OFFER.minQuantity;

/** The first pieces in the bag, one mark each, a line of two counted twice. */
export const stackUnits = (lines: readonly Line[], byHandle: ReadonlyMap<string, JewelPiece>, max = STACK_SETTINGS): StackMark[] => {
  const units: StackMark[] = [];
  for (const line of lines) {
    if (units.length >= max) break;
    const mark = lineMark(line, byHandle.get(line.id));
    for (let i = 0; i < line.quantity && units.length < max; i += 1) units.push(mark);
  }
  return units;
};

/** The step a setting stands for: the offer earned with that many pieces, if there is one. */
export const offerAtSetting = (pieces: number) => QUANTITY_OFFERS.find((offer) => offer.minQuantity === pieces) ?? null;

/**
 * How far the row's two lines are drawn, each from 0 to 1. The first runs
 * between the piece settings and reaches the last one that holds a piece. The
 * second runs on from there to the gift, as far as the bag's total has come
 * toward it, and only once every piece setting is filled (the same reading
 * as the shop's offer bar): before that the gift's own card says how far.
 */
export const stackLines = (totalItems: number, goodsTotal: number, chain: boolean, settings = STACK_SETTINGS) => {
  const filled = Math.min(Math.max(totalItems, 0), settings);
  const pieces = settings > 1 ? Math.max(0, filled - 1) / (settings - 1) : filled ? 1 : 0;
  const toGift = filled < settings ? 0 : chain ? 1 : Math.min(1, Math.max(0, goodsTotal / CHAIN_GIFT.minimum));
  return { filled, pieces, toGift };
};

/** Rupees still to go before the free chain, on the bag's total after its discount. */
export const chainShort = (goodsTotal: number) => Math.max(0, Math.ceil(CHAIN_GIFT.minimum - goodsTotal));

/** A piece as it is offered beside the bag: in one colour, and pictured,
    priced, linked and marked as that colour. */
export type Offered = { variant?: JewelVariant; colour?: string; image: string; price: number; to: string; mark?: StackMark };

/**
 * How a piece is offered beside the bag, the way the product page's own
 * one-tap rows do it (pdp/PdpBundle): a piece sold in metals or stones is
 * offered in the one already chosen in the bag (`prefer`, the choices of the
 * piece added last) when it can be bought in it, else in the one pictured,
 * else in the first that can be bought. The card shows that colour's own
 * photograph and price, links to the page on that colour, and one tap adds
 * that variant and no other.
 */
export const offeredAs = (piece: JewelPiece, prefer: Record<string, string> = {}): Offered => {
  const variant = oneTapVariant(piece, prefer);
  const option = colourOption(piece);
  const colour = variant && option ? variant.options[option.name] : undefined;
  return {
    variant,
    colour,
    image: variantPhoto(piece, variant) ?? cardCover(piece),
    price: variant?.price ?? piece.price,
    to: `/jewellery/${piece.handle}${colour ? `?colour=${encodeURIComponent(colour.toLowerCase())}` : ""}`,
    mark: option && colour ? lineMark({ id: piece.handle, name: piece.name, quantity: 1, selectedOptions: [{ name: option.name, value: colour }] }, piece) : undefined,
  };
};

/* A piece sold in colours is offered only when the colour a tap would add has
   a photograph of its own: a card must never picture one colour and add
   another. */
const picturedAsAdded = (piece: JewelPiece, prefer: Record<string, string>) => {
  const variant = oneTapVariant(piece, prefer);
  return !variant || !colourOption(piece) || Boolean(variantPhoto(piece, variant));
};

/* The free gift is never offered for sale beside the bag that is working
   toward it. */
const GIFT_HANDLE = "toggle-link-chain";
/* As lib/pairings counts a piece buyable. */
const buyable = (piece: JewelPiece) => piece.availableForSale !== false && Boolean(piece.variantId) && Boolean(piece.image);

/**
 * Up to `count` pieces to offer beside the bag, at any size of bag. The same
 * rules as the live bag's one suggestion (lib/pairings `bagAddOns`): only
 * pieces held in deep stock, buyable, not pre-order, needing no choice and no
 * size, and not already in the bag. A piece must go with every piece in the
 * bag by the shop's own pairing table (a second bracelet is never offered to
 * a bag with a bracelet in it), so the row thins out as the bag fills; and a
 * piece sold in colours must have a photograph of the colour a tap would add
 * (`prefer`, as `offeredAs` reads it).
 * Ranked by how well each goes with the piece added last, then with the
 * pieces before it, then by stock; and no two of a kind while another kind
 * is left, so the row is not three pairs of hoops.
 */
export const bagSuggestions = (inBag: readonly string[], catalogue: readonly JewelPiece[], count = 3, prefer: Record<string, string> = {}): JewelPiece[] => {
  const anchors = [...inBag]
    .reverse()
    .map((handle) => catalogue.find((piece) => piece.handle === handle))
    .filter((piece): piece is JewelPiece => Boolean(piece));
  if (!anchors.length || count < 1) return [];
  const taken = new Set(inBag);
  const stock = (piece: JewelPiece) => DEEP_STOCK[piece.handle] ?? 0;
  const ranked = catalogue
    .filter(
      (piece) =>
        stock(piece) > 0 &&
        piece.handle !== GIFT_HANDLE &&
        !taken.has(piece.handle) &&
        kindOf(piece) !== "ring" &&
        buyable(piece) &&
        !isPreorder(piece) &&
        !choiceNeeded(piece) &&
        picturedAsAdded(piece, prefer),
    )
    .map((piece) => {
      const scores = anchors.map((anchor) => matchScore(anchor, piece, false));
      return { piece, last: scores[0], rest: Math.max(0, ...scores.slice(1)), low: Math.min(...scores) };
    })
    .filter(({ low }) => low > 0)
    .sort((a, b) => b.last - a.last || b.rest - a.rest || stock(b.piece) - stock(a.piece) || a.piece.handle.localeCompare(b.piece.handle));
  const picked: JewelPiece[] = [];
  const kinds = new Set<string>();
  for (const { piece } of ranked) {
    if (picked.length >= count) break;
    if (kinds.has(kindOf(piece))) continue;
    kinds.add(kindOf(piece));
    picked.push(piece);
  }
  for (const { piece } of ranked) {
    if (picked.length >= count) break;
    if (!picked.includes(piece)) picked.push(piece);
  }
  return picked;
};
