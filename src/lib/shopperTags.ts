/*
  Shopify's tags are two things at once: words about a piece, and the shop's
  own filing (who made it, which edition it came in). A page carries and shows
  only the first kind. On 26 Dec 2026 a supplier's name stood among the styles
  in the shop's filter, and under every second search result.

  This is the list of the first kind. A tag that is not on it stays in Shopify,
  for the shop to work with, whatever is added there. A new word for shoppers
  is added here, and to lib/shopFilters if it should be one to filter by.
*/
const WORDS = new Set([
  // metal
  "18k gold tone plated",
  "rhodium silver tone plated",
  "rhodium plated",
  "silver tone",
  "rose gold tone",
  "two tone",
  "tri tone",
  // stone
  "cubic zirconia",
  "pearl",
  "enamel",
  // wear
  "waterproof",
  "tarnish free",
  "hypoallergenic",
  "adjustable",
  "sterling silver posts",
  // kind and shape
  "ring",
  "earrings",
  "necklace",
  "bracelet",
  "jewellery set",
  "hoops",
  "huggies",
  "studs",
  "ear cuff",
  "choker",
  "cuff",
  "bangle",
  "tennis",
  "eternity",
  "tubogas",
  // motif
  "heart",
  "clover",
  "evil eye",
  // the line, and how a piece is sold (lib/pairings reads this one)
  "demi fine",
  "naira petite",
  "pre-order",
]);

/** The tags of a piece that are words about it, as Shopify spells them. */
export const shopperTags = (tags: string[] | undefined): string[] => (tags ?? []).filter((tag) => WORDS.has(tag.trim().toLowerCase()));

/** A piece as a page may write it into its saved copy (lib/savedShop, a product page's own data). */
export const withShopperTags = <P extends { tags?: string[] }>(piece: P): P => (piece.tags ? { ...piece, tags: shopperTags(piece.tags) } : piece);
