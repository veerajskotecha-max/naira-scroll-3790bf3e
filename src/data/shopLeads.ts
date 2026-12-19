import type { JewelCategory } from "@/data/jewellery";

/*
  The pieces each shop page opens on, in order, before the rest of the shop
  follows by what sells (lib/shopOrder `orderForShop`). Chosen by the owner
  and from Shopify's sales to 19 Dec 2026 (data/salesRank): the pieces in
  the reels, the best sellers, the newest piece the owner asked to keep in
  front, and best sellers with deep stock, so the stock that sells runs
  down. Shop All mixes the four kinds of jewellery, so it never opens on a
  run of rings. A piece that is sold out leaves its place and goes to
  the end with the other sold-out pieces; a handle Shopify no longer lists
  is skipped.

  Owner, 19 Dec 2026: "we have 5-7 top products as the reel products, keep
  the heartbeat necklace (latest add) and other bestsellers ... so stock
  runs better and runs out faster. Do for ring, bracelet and everything."
*/
export const SHOP_LEADS: Readonly<Record<"All" | JewelCategory, readonly string[]>> = {
  All: [
    "cushion-halo-ring", //            most sold in the last 30 days; in the reels
    "woven-gold-hoops", //             most sold in 90 days; deepest stock of the best sellers
    "prism-riviere-bracelet", //       most revenue in 90 days; in the reels
    "two-tone-heart-snake-chain", //   the newest heart necklace, kept in front (owner)
    "baguette-huggies", //             second most sold in 90 days
    "torsade-pearl-cuff", //           rising: 13 of its 18 sales in the last 30 days
    "heartline-paperclip-necklace", // in the reels
    "lilac-papillon-ring", //          in the reels
    "heartbead-bracelet", //           in the reels
    "brushed-gold-huggies", //         in the reels; deep stock
    "baguette-eternity-band", //       seventh most sold in 90 days
    "toggle-link-chain", //            in the reels; deep stock
  ],
  Rings: [
    "cushion-halo-ring",
    "baguette-eternity-band",
    "lilac-papillon-ring",
    "asscher-solitaire-ring",
    "mesh-band-ring",
    "watch-link-ring",
    "linked-trio-ring",
    "halo-curve-ring",
  ],
  Bracelets: [
    "prism-riviere-bracelet",
    "torsade-pearl-cuff",
    "heartbead-bracelet",
    "baguette-tennis-bracelet",
    "emerald-carre-bracelet",
    "bougainvillea-vine-bracelet",
    "bold-nocturne-bracelet",
    "triple-coil-wrap-bangle",
  ],
  Earrings: [
    "woven-gold-hoops",
    "baguette-huggies",
    "bold-dome-huggies",
    "aqua-heart-drops-silver",
    "brushed-gold-huggies",
    "bold-nocturne-drops",
    "prism-cluster-studs-silver",
    "tri-row-baguette-hoops",
  ],
  Necklaces: [
    "two-tone-heart-snake-chain",
    "bold-nocturne-chain",
    "heartline-paperclip-necklace",
    "baguette-tennis-necklace",
    "marquise-drop-choker",
    "toggle-link-chain",
    "charm-box-chain",
    "marquise-layering-set",
  ],
};

/** The pieces a page opens on: its kind's, else Shop All's. */
export const leadsFor = (category?: JewelCategory | "All" | null): readonly string[] => SHOP_LEADS[category ?? "All"] ?? SHOP_LEADS.All;

/* The "Most loved" row above Shop All's grid: the three pieces that sold
   most over the last 30 days with stock to sell (data/salesRank), each in
   the reels. */
export const MOST_LOVED: readonly string[] = ["cushion-halo-ring", "woven-gold-hoops", "prism-riviere-bracelet"];
