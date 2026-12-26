import type { JewelPiece } from "@/data/jewellery";
import { BAGUETTE_COLOURS } from "@/data/baguetteBracelet";
import { shopifyImage } from "@/lib/shopifyImage";
import { withShopperTags } from "@/lib/shopperTags";

/*
  The Baguette Bracelet's landing page, worked out apart from its components:
  which colours there are to show, which one the page opens on, which
  photographs it shows and in what order, and the few words that count them.

  Each colour is a Shopify listing of its own (data/baguetteBracelet). A
  colour's price, stock, photographs and description are always that
  listing's; nothing about a colour is written here.
*/

/** A colour of the bracelet, with the listing that sells it. */
export type BaguetteColour = { colour: string; handle: string; tint: string; piece: JewelPiece };

/**
 * The colours there are to show, in the advert's order: every listed colour
 * the shop still has a listing for. A colour Shopify no longer returns is
 * simply not offered, and the page counts the ones that are left.
 */
export const coloursOf = (pieces: ReadonlyArray<JewelPiece | null | undefined>): BaguetteColour[] => {
  const byHandle = new Map(pieces.flatMap((piece) => (piece ? [[piece.handle, piece] as const] : [])));
  return BAGUETTE_COLOURS.flatMap(({ colour, handle, tint }) => {
    const piece = byHandle.get(handle);
    return piece ? [{ colour, handle, tint, piece }] : [];
  });
};

/** A colour that can be bought now. Sold out, it is reserved on WhatsApp instead. */
export const isBuyable = (colour: BaguetteColour) => colour.piece.availableForSale !== false;

/** The colour a link names (?colour=navy), whatever its case; nothing for a colour the bracelet does not come in. */
export const colourFromLink = (colours: readonly BaguetteColour[], param?: string | null): BaguetteColour | undefined => {
  const wanted = param?.trim().toLowerCase();
  return wanted ? colours.find((entry) => entry.colour.toLowerCase() === wanted) : undefined;
};

/** The listing a link's colour names, from the list alone: known before any listing has been read. */
export const handleFromLink = (param?: string | null): string | undefined => {
  const wanted = param?.trim().toLowerCase();
  return wanted ? BAGUETTE_COLOURS.find((entry) => entry.colour.toLowerCase() === wanted)?.handle : undefined;
};

/**
 * The colour the page opens on: the one its link names (an advert for one
 * colour links to ?colour=navy), else the first that can be bought, in the
 * advert's order, so the page never opens on a colour it cannot sell while
 * another is in stock.
 */
export const openingColour = (colours: readonly BaguetteColour[], param?: string | null): BaguetteColour | undefined =>
  colourFromLink(colours, param) ?? colours.find(isBuyable) ?? colours[0];

const fileOf = (url: string) => url.split("?")[0].split("/").pop() ?? "";
const SIZE_GUIDE = /size[-_ ]?guide/i;

/* The four photographs each colour was listed with, by the number its file
   name ends in: the whole bracelet, on the wrist, the stones close, on the
   model. Shopify holds them in a different order for different colours
   (Violet leads with the wrist, Navy with the model), and a page whose first
   photograph changed kind with every colour would not read as one bracelet
   changing colour. */
const SHOTS = ["01", "03", "04", "02"] as const;
const shotOf = (url: string) => /-(\d\d)\.[a-z0-9]+$/i.exec(fileOf(url))?.[1];

/**
 * A colour's photographs in one order for every colour: the whole bracelet
 * first, then the wrist, the stones and the model; any photograph added to
 * the listing later, in the listing's order; the size guide last.
 */
export const photosOf = (piece: JewelPiece): string[] => {
  const all = Array.from(new Set(piece.gallery?.length ? piece.gallery : [piece.image])).filter(Boolean);
  const guide = all.filter((url) => url === piece.sizeGuide || SIZE_GUIDE.test(url));
  const photos = all.filter((url) => !guide.includes(url));
  const rank = (url: string) => {
    const at = SHOTS.indexOf((shotOf(url) ?? "") as (typeof SHOTS)[number]);
    return at < 0 ? SHOTS.length : at;
  };
  return [...photos.map((url, index) => ({ url, index })).sort((a, b) => rank(a.url) - rank(b.url) || a.index - b.index).map(({ url }) => url), ...guide];
};

/** The whole bracelet: the photograph a colour is first seen in. */
export const leadPhotoOf = (piece: JewelPiece): string => photosOf(piece)[0] ?? piece.image;

/* The stones, cut from the close photograph (…-04): a square of one and a
   half baguettes in their claws, the same place in every colour's frame. The
   seven close photographs share one composition at 1288 x 1288; the region is
   in that frame's pixels. */
const STONES = { left: 130, top: 760, size: 210 } as const;

/**
 * A colour's swatch: its own stones, photographed. Nothing when the listing
 * has no close photograph by that name, and the swatch stays its flat tint.
 */
export const swatchOf = (piece: JewelPiece, width = 96): string | undefined => {
  const close = (piece.gallery ?? []).find((url) => shotOf(url) === "04");
  if (!close || !close.includes("cdn.shopify.com")) return undefined;
  try {
    const url = new URL(shopifyImage(close, width));
    url.searchParams.set("crop", "region");
    url.searchParams.set("crop_left", String(STONES.left));
    url.searchParams.set("crop_top", String(STONES.top));
    url.searchParams.set("crop_width", String(STONES.size));
    url.searchParams.set("crop_height", String(STONES.size));
    return url.toString();
  } catch {
    return undefined;
  }
};

const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** "Seven": a count as the page says it. */
export const countWord = (count: number): string => COUNT[count] ?? String(count);

/** "Seven colours", from the colours there are; "One colour" when one is left. */
export const coloursLine = (count: number): string => `${countWord(count)} ${count === 1 ? "colour" : "colours"}`;

/**
 * The price said once for all the colours, as the end of a sentence:
 * "₹1,299 each" while they share a price, "from ₹1,199" if Shopify ever
 * prices them apart. Read from the listings, so a price change in Shopify is
 * all it takes.
 */
export const priceLine = (colours: readonly BaguetteColour[]): string => {
  const prices = colours.map((entry) => entry.piece.price).filter((price) => price > 0);
  if (!prices.length) return "";
  const low = Math.min(...prices);
  const label = `₹${low.toLocaleString("en-IN")}`;
  return prices.every((price) => price === low) ? `${label} each` : `from ${label}`;
};

/**
 * The colours ticked when the page opens its "Stack the colours" panel: the
 * colour being looked at, and Clear beside it. The listings' own styling tips
 * pair a colour with "a clear line bracelet"; Clear itself is paired with the
 * first other colour. Only colours that can be bought, and never one already
 * in the bag.
 */
export const stackOpening = (colours: readonly BaguetteColour[], selected: string, inBag: ReadonlySet<string> = new Set()): string[] => {
  const open = colours.filter((entry) => isBuyable(entry) && !inBag.has(entry.handle));
  const first = open.find((entry) => entry.handle === selected);
  const partner =
    open.find((entry) => entry.colour === "Clear" && entry.handle !== selected) ?? open.find((entry) => entry.handle !== selected);
  return [first, partner].flatMap((entry) => (entry ? [entry.handle] : []));
};

/**
 * What one more tick would do, in the panel's own words. Empty when one more
 * piece reaches no richer step of the offer.
 */
export const stackNudge = (count: number, rateNow: number, rateNext: number, bagHasPieces: boolean): string => {
  if (!(rateNext > rateNow)) return "";
  const percent = `${Math.round(rateNext * 100)}%`;
  if (bagHasPieces) return `Tick one more for ${percent} off your whole bag.`;
  const all = count + 1;
  return `Tick one more for ${percent} off ${all === 2 ? "both" : `all ${(COUNT[all] ?? String(all)).toLowerCase()}`}.`;
};

/**
 * A piece as the page carries it between the build and the browser: the
 * listing without its run-together description, which the page never draws
 * (it draws the blurb, the tip, the details and the care lines parsed from it).
 */
export const leanPiece = ({ description: _description, ...piece }: JewelPiece): JewelPiece => withShopperTags(piece);
