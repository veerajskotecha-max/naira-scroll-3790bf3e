import type { JewelPiece } from "@/data/jewellery";
import { colourOption, colourPhotos } from "@/lib/colourCards";
import { STONE_CROPS } from "@/lib/stoneCrops";
import { toneOfValue, type ToneKey } from "@/lib/tone";

/*
  PREVIEW ONLY (look "c", lib/look.ts). A colour's mark is a photograph, never
  a drawing, and ONE stone fills it edge to edge. Three sources, in this order:

    1. the colour's own photo, where a stone in it is large enough to fill the
       square (lib/stoneCrops), cut by the shop's image service, so nothing new
       is stored;
    2. the colour's general swatch: one photograph of that colour, cut from one
       of the shop's own pieces (public/look/stones/<colour>.jpg). Gold and
       silver are always this one: the polished face of the same ring, in each
       metal;
    3. nothing, and the mark is a plain square of the colour (look/Gem).

  Nothing here is drawn, generated or borrowed from another shop: every pixel
  is from a photograph already on a product's own page.
*/
const fileOf = (url: string) => url.split("?")[0].split("/").pop() ?? "";

/** A photo cut close on its stone, `px` wide; undefined when the photo has no
    square (lib/stoneCrops) or is not served by the shop's image service. */
export const stoneCrop = (photo: string | undefined | null, px = 96): string | undefined => {
  if (!photo) return undefined;
  const square = STONE_CROPS[fileOf(photo)];
  if (!square) return undefined;
  try {
    const url = new URL(photo);
    if (url.hostname !== "cdn.shopify.com") return undefined;
    const [left, top, side] = square;
    /* Never ask for more pixels than the square holds. */
    const size = String(Math.min(px, side));
    url.searchParams.set("width", size);
    url.searchParams.set("height", size);
    url.searchParams.set("crop", "region");
    url.searchParams.set("crop_left", String(left));
    url.searchParams.set("crop_top", String(top));
    url.searchParams.set("crop_width", String(side));
    url.searchParams.set("crop_height", String(side));
    return url.toString();
  } catch {
    return undefined;
  }
};

/** The colours that have a general swatch on file. */
const SWATCHES: ReadonlySet<ToneKey> = new Set<ToneKey>(["gold", "silver", "rose", "pearl", "clear", "green", "red", "violet", "blue", "aqua", "pink", "black"]);

/** A colour's general swatch: one photograph of it, from the shop's own pieces. */
export const tonePhoto = (key: ToneKey | null | undefined): string | undefined => (key && SWATCHES.has(key) ? `/look/stones/${key}.jpg` : undefined);

/** A shade its family's swatch would get wrong: a lilac stone is filed under
    Violet, but the violet swatch is a deep one. */
const SHADES: Partial<Record<ToneKey, readonly [RegExp, string]>> = { violet: [/\b(lilac|lavender)\b/i, "/look/stones/lilac.jpg"] };

/** The general swatch for a colour as it is worded ("Lavender", "Lilac Papillon
    Ring"): the shade's own where it has one, else its family's. */
export const swatchFor = (words: string | undefined, key: ToneKey | null | undefined = words ? toneOfValue(words) : null): string | undefined => {
  const shade = key ? SHADES[key] : undefined;
  return shade && words && shade[0].test(words) ? shade[1] : tonePhoto(key);
};

/** The mark of one colour a piece is sold in ("Ruby", "Silver"): that colour's
    own photo cut close, else the colour's general swatch. */
export const colourMark = (piece: JewelPiece, value: string): string | undefined =>
  stoneCrop(colourPhotos(piece).get(value)) ?? swatchFor(value);

/** The mark of a piece sold one way: any photo of its own with a square. */
export const ownMark = (piece: JewelPiece): string | undefined => {
  for (const photo of [piece.image, ...(piece.gallery ?? [])]) {
    const cut = stoneCrop(photo);
    if (cut) return cut;
  }
  return undefined;
};

/**
 * The mark of a piece as it stands in a bag or on its own page: in the colour
 * it was chosen in (`value`) when it is sold in colours, else as itself, else
 * the general swatch of the colour the look files it under (`key`).
 */
export const pieceMark = (piece: JewelPiece | undefined, value: string | undefined, key: ToneKey): string | undefined => {
  if (value) {
    const chosen = piece && colourOption(piece) ? colourMark(piece, value) : swatchFor(value);
    if (chosen) return chosen;
  }
  return (piece ? ownMark(piece) : undefined) ?? swatchFor(piece?.name, key);
};
