import type { JewelPiece } from "@/data/jewellery";
import { cardCover, morePhotos } from "@/lib/cardCover";
import { colourPhotos } from "@/lib/colourCards";
import type { ToneKey } from "@/lib/tone";
import { withShopperTags } from "@/lib/shopperTags";

/*
  A shop page (Shop All, a category) is pre-built with the whole catalogue in
  it, and is on screen before this code is (scripts/prerender.ts, main.tsx).
  But the app that then takes it over knew only the 21 pieces bundled with the
  code until Shopify had answered: for a second or two on a phone other pieces
  stood in the first rows, the counts and the "Bestseller" plates were gone,
  and then all of it came back (a layout shift of 0.25 on Shop All, filmed on
  23 Dec 2026).

  So the saved page carries what it was drawn from: its first cards, in their
  order, and its counts. The app opens on those, and Shopify's answer replaces
  them. As with a product page's own piece (`nf-piece`), it is only ever the
  shop's own catalogue as it stood at the last publish: what the shopper is
  already looking at.
*/
export type SavedCard = {
  piece: JewelPiece;
  /** The colour the page opens the card on ("rose" on the Rose Gold page). */
  prefer?: ToneKey | null;
  bestseller?: boolean;
};
export type SavedShop = {
  /** The path of the page this was saved from. */
  page: string;
  /** How many pieces its list holds, all told. */
  total: number;
  /** The lowest price in the list, where the page says it. */
  from?: number;
  /** How many pieces each colour holds, where the page has the row of colours. */
  tones?: Partial<Record<ToneKey, number>>;
  /** The first cards, in the page's order. */
  cards: SavedCard[];
};

export const SAVED_SHOP_ID = "nf-shop";

/**
 * A piece as its card draws it: without the words only its own page says, and
 * with only the photographs a card can show, and only the tags that are words
 * about it (lib/shopperTags). It weighs a tenth of the piece.
 */
export const cardPiece = (piece: JewelPiece): JewelPiece => {
  const { description: _description, stylingTip: _tip, details: _details, care: _care, galleryAlt: _alt, sizeGuide: _guide, gallery, ...rest } = piece;
  const cover = cardCover(piece);
  const shown = new Set([cover, ...colourPhotos(piece).values(), ...morePhotos(piece, cover)]);
  return withShopperTags({ ...rest, blurb: "", materials: "", cover, gallery: gallery?.filter((url) => shown.has(url)) });
};

/** What a page writes into its saved copy (look/SavedShopData). */
export const savedShopJson = (shop: SavedShop): string =>
  JSON.stringify({ ...shop, cards: shop.cards.map((card) => ({ ...card, piece: cardPiece(card.piece) })) }).replace(/</g, "\\u003c");

/* Read once, before the app's first commit empties the saved page, and kept
   for the visit: the element itself is gone after that. */
let found: SavedShop | null | undefined;

/** What the page at this path was saved with, when it is the page the shopper landed on. */
export const readSavedShop = (path: string): SavedShop | null => {
  if (found === undefined) {
    try {
      const said = JSON.parse(document.getElementById(SAVED_SHOP_ID)?.textContent || "null") as SavedShop | null;
      found = said?.page && Array.isArray(said.cards) && said.cards.length ? said : null;
    } catch {
      found = null;
    }
  }
  return found && found.page === path.replace(/\/+$/, "") ? found : null;
};
