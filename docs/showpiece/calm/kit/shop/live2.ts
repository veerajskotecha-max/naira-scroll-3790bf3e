/* Read-only: what the shop sells today, by its own mapping, without the tags; which pieces belong to each of its collection pages and occasions. */
import { writeFileSync } from "node:fs";
import { fetchShopifyProducts } from "@/lib/shopify";
import { liveCatalogue } from "@/hooks/useLiveJewellery";
import { collectionPieces, matchesOccasion } from "@/lib/jewelleryCollections";
import { colourCards } from "@/lib/colourCards";
import { allLandings } from "@/data/seoContent";
import { SHOP_WORDS } from "@/lib/shopFilters";
import { isAdjustableRing } from "@/data/ringFit";
const nodes = await fetchShopifyProducts();
const pieces = liveCatalogue(nodes);
const out = pieces.map((p) => ({
  handle: p.handle, name: p.name, title: nodes.find((n) => n.handle === p.handle)?.title, category: p.category, price: p.price, was: p.compareAtPrice ?? null,
  variantId: p.variantId, there: p.availableForSale, tag: p.tag, sku: p.sku,
  pre: (p.tags ?? []).some((t) => t.trim().toLowerCase() === "pre-order"),
  adjustable: isAdjustableRing(p),
  occasions: ["Everyday", "Festive", "Wedding"].filter((t) => matchesOccasion(p, t)),
  words: SHOP_WORDS.filter((w) => w.fits(p)).map((w) => w.key),
  options: p.options, variants: p.variants?.map((v) => ({ id: v.id, price: v.price, was: v.compareAtPrice ?? null, there: v.availableForSale, options: v.options })),
}));
const to = process.argv[process.argv.length - 1];
writeFileSync(to, JSON.stringify(out));
const cards = colourCards(pieces);
writeFileSync(to.replace("live.json", "landings.json"), JSON.stringify(Object.fromEntries(allLandings.map((l) => [l.slug, [...new Set(collectionPieces(cards, l).map((p) => p.handle))]]))));
console.log(nodes.length, pieces.length, out.filter((p) => !p.there).length, "sold out", out.filter((p) => p.pre).length, "pre-order", out.filter((p) => p.name !== p.title).map((p) => `${p.name} / ${p.title}`));
console.log(allLandings.map((l) => `${l.slug} ${l.category ?? "-"} ${new Set(collectionPieces(cards, l).map((p) => p.handle)).size}${l.canonicalSlug ? " = " + l.canonicalSlug : ""}`).join("\n"));
