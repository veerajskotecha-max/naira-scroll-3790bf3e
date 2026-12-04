/**
 * Regenerates src/data/baguetteBraceletSnapshot.ts from live Shopify.
 *
 *   npx vite-node scripts/generate-baguette-snapshot.ts
 *
 * The Baguette Bracelet landing page (/baguette-bracelet) draws its colours
 * from this file until Shopify answers. It asks Shopify for those listings
 * only, so it can be run on its own whenever a colour is added, repriced,
 * rephotographed or retired, without touching the catalogue's own files.
 * baguetteBraceletSnapshot.test.ts fails while a listed colour has no entry.
 */
import { fetchShopifyProductByHandle } from "@/lib/shopify";
import { BAGUETTE_HANDLES } from "@/data/baguetteBracelet";
import { writeBaguetteSnapshot } from "./baguetteSnapshot";

const nodes = await Promise.all(BAGUETTE_HANDLES.map((handle) => fetchShopifyProductByHandle(handle)));
const pieces = writeBaguetteSnapshot(nodes);
console.log(`wrote ${pieces.length} of ${BAGUETTE_HANDLES.length} colours`);
console.log(pieces.map((p) => `  ${p.availableForSale ? " " : "×"} ${p.handle}  ₹${p.price}`).join("\n"));
const missing = BAGUETTE_HANDLES.filter((handle) => !pieces.some((p) => p.handle === handle));
if (missing.length) console.warn(`not listed in Shopify, left out: ${missing.join(", ")}`);
