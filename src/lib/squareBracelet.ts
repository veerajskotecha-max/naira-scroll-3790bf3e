import type { JewelPiece } from "@/data/jewellery";
import { SQUARE_GROUPS, type SquareGroupName } from "@/data/squareBracelet";
import { isBuyable, type BaguetteColour } from "@/lib/baguetteBracelet";
import { shopifyImage } from "@/lib/shopifyImage";

/*
  The square and round bracelets' landing page, worked out apart from its
  components: which colours there are to show in each group, which one the
  page opens on, how a link names a colour, and which photographs a colour
  shows. The Baguette Bracelet page's own helpers (lib/baguetteBracelet) do
  the rest: a colour here is one of its colours with the group it is in.

  Each colour is a Shopify listing of its own (data/squareBracelet). A
  colour's price, stock, photographs and description are always that
  listing's; nothing about a colour is written here.
*/

/** A colour of one of the bracelets, with the listing that sells it and its group. */
export type SquareColour = BaguetteColour & { group: SquareGroupName };

/** A group as the page draws it: its name, its heading, and the colours the shop still lists. */
export type SquareGroup = { name: SquareGroupName; title: string; colours: SquareColour[] };

/**
 * The groups there are to show, in the advert's order, each with every listed
 * colour the shop still has a listing for. A colour Shopify no longer returns
 * is simply not offered; a group left with none is not drawn.
 */
export const groupsOf = (pieces: ReadonlyArray<JewelPiece | null | undefined>): SquareGroup[] => {
  const byHandle = new Map(pieces.flatMap((piece) => (piece ? [[piece.handle, piece] as const] : [])));
  return SQUARE_GROUPS.flatMap((group) => {
    const colours = group.colours.flatMap(({ colour, handle, tint }) => {
      const piece = byHandle.get(handle);
      return piece ? [{ colour, handle, tint, piece, group: group.name }] : [];
    });
    return colours.length ? [{ name: group.name, title: group.title, colours }] : [];
  });
};

/** Every colour of every group, in order. */
export const allColours = (groups: readonly SquareGroup[]): SquareColour[] => groups.flatMap((group) => group.colours);

/**
 * A colour as the address names it: "round-green", group and colour, since
 * Green and Violet come in both. What the page writes, and what an advert for
 * one colour links to (?colour=round-clear).
 */
export const linkNameOf = (entry: { group: SquareGroupName; colour: string }) => `${entry.group}-${entry.colour}`.toLowerCase();

/* The group and colour a link names. "round-green" names both; a bare
   "green" or "Blush", as a hand-typed link might, is the first group's. */
const parseLink = (param?: string | null): { group?: string; colour: string } | undefined => {
  const wanted = param?.trim().toLowerCase();
  if (!wanted) return undefined;
  const at = wanted.indexOf("-");
  const head = at > 0 ? wanted.slice(0, at) : "";
  return SQUARE_GROUPS.some((group) => group.name.toLowerCase() === head) ? { group: head, colour: wanted.slice(at + 1) } : { colour: wanted };
};

const matches = (link: { group?: string; colour: string }, entry: { group: string; colour: string }) =>
  (!link.group || link.group === entry.group.toLowerCase()) && link.colour === entry.colour.toLowerCase();

/** The colour a link names (?colour=round-green), whatever its case; nothing for a colour neither bracelet comes in. */
export const colourFromLink = (colours: readonly SquareColour[], param?: string | null): SquareColour | undefined => {
  const link = parseLink(param);
  return link ? colours.find((entry) => matches(link, entry)) : undefined;
};

/** The listing a link's colour names, from the list alone: known before any listing has been read. */
export const handleFromLink = (param?: string | null): string | undefined => {
  const link = parseLink(param);
  if (!link) return undefined;
  for (const group of SQUARE_GROUPS) {
    const found = group.colours.find((entry) => matches(link, { group: group.name, colour: entry.colour }));
    if (found) return found.handle;
  }
  return undefined;
};

/**
 * The colour the page opens on: the one its link names, else the first that
 * can be bought, in the advert's order (the square bracelet's first), so the
 * page never opens on a colour it cannot sell while another is in stock.
 */
export const openingColour = (colours: readonly SquareColour[], param?: string | null): SquareColour | undefined =>
  colourFromLink(colours, param) ?? colours.find(isBuyable) ?? colours[0];

const fileOf = (url: string) => url.split("?")[0].split("/").pop() ?? "";
const SIZE_GUIDE = /size[-_ ]?guide/i;

/**
 * A colour's photographs in its listing's own order, as its product page
 * shows them, with the size guide last. Unlike the baguette colours, these
 * listings were photographed at different times and named differently, so
 * there is no one order of shots to hold them to.
 */
export const photosOf = (piece: JewelPiece): string[] => {
  const all = Array.from(new Set(piece.gallery?.length ? piece.gallery : [piece.image])).filter(Boolean);
  const guide = all.filter((url) => url === piece.sizeGuide || SIZE_GUIDE.test(fileOf(url)));
  return [...all.filter((url) => !guide.includes(url)), ...guide];
};

/** The photograph a colour is first seen in. */
export const leadPhotoOf = (piece: JewelPiece): string => photosOf(piece)[0] ?? piece.image;

/* The close photograph of the stones: the one each listing's own words call
   its "macro detail" (data/jewellery `galleryAlt`), else "…-04", its file
   name in the listings photographed together. */
const CLOSE_FILE = /-04\.[a-z0-9]+$/i;
const isClose = (piece: JewelPiece, url: string) => /macro/i.test(piece.galleryAlt?.[url.split("?")[0]] ?? "") || CLOSE_FILE.test(fileOf(url));

/**
 * A colour's tile in "Stack the colours": its stones close, where the listing
 * has that photograph, else the photograph it is first seen in. Whole, not
 * cut: these listings' close photographs do not share one frame.
 */
export const tilePhotoOf = (entry: { piece: JewelPiece }, width: number): string => {
  const photos = photosOf(entry.piece);
  const close = photos.find((url) => isClose(entry.piece, url));
  return shopifyImage(close ?? photos[0] ?? entry.piece.image, width);
};
