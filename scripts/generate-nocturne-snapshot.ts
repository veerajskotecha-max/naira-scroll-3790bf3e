/**
 * Regenerates src/data/boldNocturneSetSnapshot.ts from live Shopify (read only).
 *
 *   npx vite-node scripts/generate-nocturne-snapshot.ts
 *
 * The Bold Nocturne set page (/bold-nocturne-set) draws its three pieces from
 * this file until Shopify answers. Run it when one of them is repriced,
 * rephotographed or retired. boldNocturneSet.test.ts fails while a listed
 * piece has no entry.
 */
import { fetchShopifyProductByHandle } from "@/lib/shopify";
import { NOCTURNE_HANDLES } from "@/data/boldNocturneSet";
import { writeNocturneSnapshot } from "./nocturneSnapshot";

const nodes = await Promise.all(NOCTURNE_HANDLES.map((handle) => fetchShopifyProductByHandle(handle)));
const pieces = writeNocturneSnapshot(nodes);
console.log(`wrote ${pieces.length} of ${NOCTURNE_HANDLES.length} pieces`);
console.log(pieces.map((p) => `  ${p.availableForSale ? " " : "×"} ${p.handle}  ₹${p.price}  MRP ₹${p.compareAtPrice ?? "-"}`).join("\n"));
