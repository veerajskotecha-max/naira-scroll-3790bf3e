/*
  What sells: each jewellery piece's units sold, read from Shopify (net items
  sold, so returns are taken off), over the 90 days to 19 Dec 2026 and the
  last 30 days of those. Gifts (the free Toggle Link Chain) are left out.
  The shop's order and its "Bestseller" mark are drawn from these
  (lib/shopOrder `salesScore`), so a piece is called a bestseller because it
  sold, not because it was looked at.

  The numbers are a copy, not a live feed: the shop cannot read Shopify's
  sales from a shopper's browser. Refresh them every few weeks, from Shopify
  Admin, with ShopifyQL:

    FROM sales SHOW net_items_sold GROUP BY product_title
      SINCE -90d UNTIL today ORDER BY net_items_sold DESC LIMIT 250
    (and the same SINCE -30d)

  matching each title to its listing's handle, and change SALES_AS_OF.
*/
export const SALES_AS_OF = "2026-12-19";

/** handle: [units sold in 90 days, units sold in the last 30 of them]. */
export const UNITS_SOLD: Readonly<Record<string, readonly [number, number]>> = {
  "cushion-halo-ring": [42, 25], "woven-gold-hoops": [45, 16], "prism-riviere-bracelet": [41, 12],
  "baguette-huggies": [42, 10], "bold-nocturne-chain": [21, 14], "baguette-tennis-bracelet": [31, 3],
  "baguette-eternity-band": [26, 7], "torsade-pearl-cuff": [18, 13], "lumiere-oval-solitaire-ring": [14, 10],
  "mesh-band-ring": [17, 5], "silk-mesh-cuff": [19, 2], "watch-link-ring": [15, 4], "star-point-band": [13, 5],
  "riviere-classique-necklace": [10, 7], "asscher-solitaire-ring": [9, 7], "marquise-drop-choker": [11, 5],
  "kiss-knot-bangle": [12, 4], "roman-numeral-trio-ring": [16, 0], "baguette-tennis-necklace": [13, 2],
  "aqua-heart-drops-silver": [8, 6], "bold-dome-huggies": [8, 6], "bougainvillea-vine-bracelet": [8, 6],
  "emerald-carre-bracelet": [8, 6], "bold-nocturne-bracelet": [9, 5], "brushed-gold-huggies": [9, 5],
  "crystal-baguette-eternity-ring": [9, 2], "cushion-solitaire-ring": [11, 0], "lilac-papillon-ring": [5, 5],
  "fine-tennis-bracelet": [6, 4], "aquarelle-riviere-bracelet": [5, 4], "marquise-layering-set": [6, 3],
  "north-star-bangle": [6, 3], "bold-nocturne-drops": [7, 2], "chain-drop-dome-ring": [7, 2],
  "lumiere-oval-bracelet": [7, 2], "heartbead-bracelet": [8, 1], "triple-coil-wrap-bangle": [4, 4],
  "whisper-pave-band": [5, 3], "linked-trio-ring": [7, 1], "pear-point-open-cuff": [7, 1], "charm-box-chain": [5, 2],
  "prism-cluster-studs-silver": [5, 2], "toggle-link-chain": [5, 2], "lumiere-solitaire-bracelet": [6, 1],
  "textured-gold-hoops": [6, 1], "navy-baguette-bracelet": [3, 3], "pave-wrap-ring": [3, 3],
  "pearl-nugget-hoops": [3, 3], "twin-cluster-open-ring": [3, 3], "v-bar-teardrop-necklace": [3, 3],
  "clover-chain-bracelet": [4, 2], "garnet-cable-cuff": [6, 0], "midnight-riviere-bracelet": [3, 2],
  "molten-panel-bracelet": [3, 2], "duo-link-necklace": [4, 1], "pearl-drop-studs": [4, 1],
  "amethyst-baguette-bracelet": [2, 2], "amethyst-carre-bracelet": [2, 2], "crystal-pear-ear-cuff": [2, 2],
  "halo-curve-ring": [2, 2], "lumiere-oval-solitaire-studs": [2, 2], "marquise-riviere-necklace": [2, 2],
  "pave-bypass-ring": [2, 2], "petite-pear-solitaire-ring": [2, 2], "prism-emerald-cut-hoops": [2, 2],
  "rouge-baguette-bracelet": [2, 2], "solitaire-pearl-drops": [2, 2], "tri-row-baguette-hoops": [2, 2],
  "dewdrop-bezel-necklace": [3, 1], "riviere-huggies-silver": [3, 1], "slim-pave-huggies": [3, 1],
  "duo-link-bracelet": [4, 0], "verdant-eternity-band": [4, 0], "clover-drop-earrings": [2, 1],
  "solitaire-charm-huggies": [2, 1], "tubogas-dome-ring": [2, 1], "verdant-circlet-studs": [2, 1],
  "first-light-set": [3, 0], "lumiere-oval-necklace": [3, 0], "open-heart-layered-bracelet": [3, 0],
  "petal-flower-studs": [3, 0], "blush-carre-bracelet": [1, 1], "bow-pear-drop-necklace": [1, 1],
  "crystal-baguette-bracelet-silver": [1, 1], "cushion-bezel-pendant": [1, 1], "golden-duet-ring": [1, 1],
  "marquise-baguette-open-ring": [1, 1], "marquise-molten-bar-ring": [1, 1], "marquise-solitaire-studs": [1, 1],
  "marquise-station-bracelet": [1, 1], "mixed-cut-quartet-ring": [1, 1], "molten-bloom-hoops": [1, 1],
  "molten-solitaire-pendant": [1, 1], "noir-baguette-bracelet": [1, 1], "noir-carre-bracelet": [1, 1],
  "pave-open-heart-studs": [1, 1], "pearl-double-halo-studs": [1, 1], "pearl-ribbon-ring": [1, 1],
  "pink-baguette-bracelet": [1, 1], "rouge-riviere-classique-bracelet": [1, 1], "sapphire-carre-bracelet": [1, 1],
  "serpentine-whisper-chain": [1, 1], "solitaire-drop-huggies": [1, 1], "tile-stone-bangle": [1, 1],
  "vintage-halo-ring": [1, 1], "baguette-arc-hoops": [2, 0], "baguette-halo-drops": [2, 0],
  "baroque-pearl-lariat": [2, 0], "birthstone-heart-necklace": [2, 0], "blush-cluster-ring": [2, 0],
  "cascade-pear-drop-earrings": [2, 0], "clover-drop-pendant-necklace": [2, 0], "droplet-open-cuff": [2, 0],
  "emerald-halo-c-hoops": [2, 0], "petite-pave-band": [2, 0], "riviere-eternal-bracelet": [2, 0],
  "rose-verdant-band": [2, 0], "solitaire-whisper-studs": [2, 0], "sorbet-riviere-bracelet": [2, 0],
  "torsade-huggies": [2, 0], "verdant-drop-earrings": [2, 0], "blush-station-bracelet": [1, 0],
  "champagne-carre-bracelet": [1, 0], "clover-trio-edit": [1, 0], "heartline-paperclip-necklace": [1, 0],
  "marquise-wheat-cuff": [1, 0], "mint-pear-drop-earrings": [1, 0], "molten-wave-ear-cuff": [1, 0],
  "monochrome-enamel-hoops": [1, 0], "nazar-cable-bangle": [1, 0], "pave-zigzag-ring": [1, 0],
  "pearl-blossom-earrings": [1, 0], "pearl-heart-layered-necklace": [1, 0], "pearl-point-studs": [1, 0],
  "pearl-reverie-bracelet": [1, 0], "petite-square-huggies": [1, 0], "prism-pear-drop-necklace": [1, 0],
  "quatrefoil-eclat-studs": [1, 0], "ribbon-bead-bracelet": [1, 0], "silver-drop-earrings": [1, 0],
};
