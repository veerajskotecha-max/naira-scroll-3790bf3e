/**
 * Regenerates src/data/squareBraceletSnapshot.ts from live Shopify.
 *
 *   npx vite-node scripts/generate-square-snapshot.ts
 *
 * The square and round bracelets' landing page (/square-bracelet) draws its
 * colours from this file until Shopify answers. It asks Shopify for those
 * listings only, so it can be run on its own whenever a colour is added,
 * repriced, rephotographed or retired, without touching the catalogue's own
 * files. squareBraceletSnapshot.test.ts fails while a listed colour has no entry.
 */
import { fetchShopifyProductByHandle } from "@/lib/shopify";
import { SQUARE_HANDLES } from "@/data/squareBracelet";
import { writeSquareSnapshot } from "./squareSnapshot";

const nodes = await Promise.all(SQUARE_HANDLES.map((handle) => fetchShopifyProductByHandle(handle)));
const pieces = writeSquareSnapshot(nodes);
console.log(`wrote ${pieces.length} of ${SQUARE_HANDLES.length} colours`);
console.log(pieces.map((p) => `  ${p.availableForSale ? " " : "×"} ${p.handle}  ₹${p.price}`).join("\n"));
const missing = SQUARE_HANDLES.filter((handle) => !pieces.some((p) => p.handle === handle));
if (missing.length) console.warn(`not listed in Shopify, left out: ${missing.join(", ")}`);
