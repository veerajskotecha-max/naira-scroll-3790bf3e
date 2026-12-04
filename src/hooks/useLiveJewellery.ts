import { useQuery } from "@tanstack/react-query";
import { fetchShopifyProducts, type ShopifyProductNode } from "@/lib/shopify";
import { variantFields } from "@/lib/variants";
import { jewellery as staticJewellery, type JewelPiece } from "@/data/jewellery";
import { isJewelleryProduct } from "@/lib/isJewelleryProduct";
import { descriptiveAlts, PACKAGING, SIZE_GUIDE } from "@/lib/galleryAlt";

const isSizeGuide = (edge: { node: { url: string; altText: string | null } }) =>
  SIZE_GUIDE.test(`${edge.node.url} ${edge.node.altText ?? ""}`);

/** Shopify occasionally places the Naira gift-box photo before the product
 * photo. Packaging is useful in the gallery, but must never become the cover.
 * The size guide always comes last: the product shots, then the box, then size. */
const productImagesFirst = (node: ShopifyProductNode): string[] =>
  node.images.edges
    .map((edge, index) => ({
      url: edge.node.url,
      index,
      rank: isSizeGuide(edge)
        ? 2
        : PACKAGING.test(`${edge.node.url} ${edge.node.altText ?? ""}`)
          ? 1
          : 0,
    }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ url }) => url);

/** The size guide photo, shown again inside the Details fold. */
const sizeGuideOf = (node: ShopifyProductNode): string | undefined => node.images.edges.find(isSizeGuide)?.node.url;

/** Per-piece picks for the photo that opens the product page's gallery — the
 * shot that sells the piece goes first. Cards have their own list
 * (data/cardCovers): there it is always the product alone. */
const COVER_PICKS: Record<string, RegExp> = {
  // Bold Nocturne Chain — the on-model shot shows the chain's true weight.
  "bold-nocturne-chain": /YF5144_2_worn/i,
  // These listings lead with their card photo in Shopify, and the product page
  // opens on that same product shot. Without a pick it would open on the
  // listing's second photo (see wornFirst).
  "baguette-tennis-necklace": /42fb467f-1368-4074-b8b5-fcb0594f8d98\./i,
  "baroque-pearl-lariat": /baroque-pearl-lariat-2\./i,
  "bold-dome-huggies": /E200570_5\./i,
  "dewdrop-bezel-necklace": /dewdrop-pendant-necklace-macro\./i,
  "duo-link-bracelet": /ad28df0a-ae8a-4ff1-aee1-d4fb29d1529f\./i,
  "emerald-deco-hoops": /67a9a867-ec89-4288-ae31-abae55c188b2\./i,
  "lilac-papillon-ring": /WR11674B2_5\./i,
  "marquise-layering-set": /marquise-layering-set-2\./i,
  "petite-pave-band": /petite-pave-band-macro\./i,
  "petite-square-huggies": /WE25284B1_5\./i,
  "ribbon-bow-earrings": /ribbon-bow-earrings-macro\./i,
  "solitaire-whisper-studs": /solitaire-whisper-studs-3\./i,
  "toggle-link-chain": /toggle-link-chain-1\./i,
  "torsade-huggies": /E156970_5\./i,
  "triple-dawn-cuff": /triple-dawn-cuff-2\./i,
  "verdant-drop-earrings": /hf_20260807_193030_5a9252be-61ad-41d8-b412-31422860c3b5\./i,
};

const coverFirst = (handle: string, urls: string[]): string[] => {
  const pick = COVER_PICKS[handle];
  if (!pick) return urls;
  const i = urls.findIndex((url) => pick.test(url));
  if (i <= 0) return urls;
  return [urls[i], ...urls.slice(0, i), ...urls.slice(i + 1)];
};

/**
 * Overlays LIVE Shopify data (images, price, variant id, availability) on top of
 * the bundled catalogue. The static file is only a first-paint fallback — once
 * the Storefront API responds, everything shown comes straight from Shopify, so
 * new photos, price edits and sold-out states appear without a redeploy.
 */
const mergeLive = (piece: JewelPiece, node?: ShopifyProductNode): JewelPiece => {
  if (!node) return piece;
  const images = productImagesFirst(node);
  const gallery = coverFirst(piece.handle, images.length ? images : piece.gallery);
  // The first buyable variant leads: its price is one the shopper can pay.
  const { lead, sku, availableForSale, choice } = variantFields(node);
  const price = lead ? lead.price : piece.price;
  // MRP only counts when Shopify actually has a higher compare-at price set.
  const compareAtPrice = lead?.compareAtPrice;
  const description = normalizeMetalCopy(node.description);

  return {
    ...piece,
    category: guessCategory(node),
    name: node.title || piece.name,
    price,
    priceLabel: `₹${price.toLocaleString("en-IN")}`,
    compareAtPrice,
    compareAtLabel: compareAtPrice ? `₹${compareAtPrice.toLocaleString("en-IN")}` : undefined,
    variantId: lead?.id ?? piece.variantId,
    // Shopify's code wins: two hand-authored pieces carried each other's.
    sku: sku ?? piece.sku,
    availableForSale,
    image: gallery[0] ?? piece.image,
    cover: node.leadImage,
    gallery,
    galleryAlt: descriptiveAlts(node.title || piece.name, node.images.edges),
    sizeGuide: sizeGuideOf(node),
    description: description || piece.description,
    /* The Details panel reads the listing too: a bundled piece kept its own
       copy here, so Shopify corrections (sizes, stones, the PVD lines) never
       reached its product page. */
    ...(description ? listingCopy(description) : {}),
    tags: node.tags ?? [],
    ...choice,
  };
};

/**
 * Metal copy hygiene for Shopify listing text:
 *  - "silver" / "sterling silver" is never claimed — those pieces are rhodium coated.
 *  - A single-metal piece must not mention the other metal anywhere in its copy
 *    (a gold piece can't suggest "pair with silver-tone studs", and vice versa).
 *    Genuine two-tone pieces (both metals named in the Plating line) are left alone.
 */
const platingLine = (raw: string) => (raw.match(/Plating:\s*([^]{0,120})/i)?.[1] ?? "").split(/Material:/i)[0];

const normalizeMetalCopy = (raw: string): string => {
  if (!raw) return raw;

  /* A piece that carries a real silver hallmark is describing actual silver,
     not a supplier calling rhodium plating "silver tone". Verdant Drop Earrings
     discloses 925 sterling silver ear posts on a copper alloy body — the rules
     below were rewriting that true statement into "925 rhodium coated metal
     posts", which is false. Leave hallmarked copy exactly as written. */
  if (/\b925\b/.test(raw)) return raw;

  // 1. Silver wording → rhodium coated, everywhere.
  let text = raw
    .replace(/rhodium plated silver[- ]tone/gi, "rhodium coated")
    .replace(/sterling silver/gi, "rhodium coated metal")
    .replace(/silver[- ]tone/gi, "rhodium coated")
    .replace(/\bsilver\b/gi, "rhodium coated")
    .replace(/rhodium coated plated/gi, "rhodium coated");

  // 2. Decide the piece's actual metal from its Plating line.
  const plating = platingLine(raw);
  const platingGold = /gold/i.test(plating);
  const platingCool = /rhodium|silver|steel/i.test(plating);
  const twoTone = (platingGold && platingCool) || /two[- ]tone/i.test(raw);
  if (twoTone) return text;

  if (platingCool && !platingGold) {
    // Rhodium piece — drop every gold reference.
    text = text
      .replace(/18k gold[- ]tone plated/gi, "rhodium coated")
      .replace(/gold[- ]tone/gi, "rhodium coated")
      .replace(/\bgold\b/gi, "rhodium coated");
  } else if (platingGold && !platingCool) {
    // Gold piece — drop every rhodium/steel reference.
    text = text
      .replace(/rhodium coated metal/gi, "18k gold tone plated metal")
      .replace(/rhodium coated/gi, "gold tone")
      .replace(/\b(?:steel|cool)[- ]tone\b/gi, "gold tone")
      .replace(/\brhodium\b/gi, "gold tone");
  }

  return text
    .replace(/(gold tone[, ]+)+gold tone/gi, "gold tone")
    .replace(/(rhodium coated[, ]+)+rhodium coated/gi, "rhodium coated")
    /* "…cut in steps, in silver tone." came out "…, in rhodium coated.": a
       plating named as the thing itself, at the end of a clause, where the
       replacement is an adjective with nothing after it to describe
       (Crystal Baguette Bracelet — Silver, 4 Dec 2026). The "in" goes. */
    .replace(/\bin rhodium coated(?=\s*[.,;:]|\s*$)/gi, "rhodium coated");
};

const isRhodium = (text: string) => /rhodium/i.test(text || "") && !/gold/i.test(text || "");

/* The one-line summary claims PVD, a steel base and waterproofing only when the
   listing does: a copper alloy piece was being called waterproof surgical
   stainless steel in its Care answers. */
const materialsOf = (description: string): string => {
  const pvd = /\bPVD\b/.test(platingLine(description));
  // Hallmarked copy keeps "silver tone" (see normalizeMetalCopy), so read that as cool too.
  const cool = isRhodium(description) || (/silver tone/i.test(description) && !/gold/i.test(description));
  const coating = cool
    ? pvd ? "PVD rhodium coated" : "Rhodium coated"
    : pvd ? "PVD 18K gold coated" : "18K gold tone plated";
  // Only the Material line counts: Verdant Drop's care text names steel to say it is not steel.
  const steel = /Material:[^.]*?stainless steel/i.test(description) ? " · surgical stainless steel" : "";
  const wear = /waterproof/i.test(description) ? "waterproof, anti-tarnish" : "anti-tarnish";
  return `${coating} · brilliant-cut zircone${steel} · ${wear}`;
};


/** Shopify productType → the four listing categories used on /jewellery. */
const CATEGORY_BY_TYPE: Record<string, JewelPiece["category"]> = {
  ring: "Rings",
  rings: "Rings",
  bracelet: "Bracelets",
  bracelets: "Bracelets",
  anklet: "Bracelets",
  earring: "Earrings",
  earrings: "Earrings",
  necklace: "Necklaces",
  necklaces: "Necklaces",
  pendant: "Necklaces",
  "jewellery set": "Necklaces",
  "jewelry set": "Necklaces",
  set: "Necklaces",
};

const guessCategory = (node: ShopifyProductNode): JewelPiece["category"] => {
  const byType = CATEGORY_BY_TYPE[(node.productType || "").trim().toLowerCase()];
  if (byType) return byType;
  const t = node.title.toLowerCase();
  if (/ring|band/.test(t)) return "Rings";
  if (/bracelet|cuff|anklet/.test(t)) return "Bracelets";
  if (/earring|stud|hoop|huggie|drop/.test(t)) return "Earrings";
  return "Necklaces";
};

/*
  Shopify's plain-text `description` has already had the HTML stripped, so the
  <li> items of the Details list arrive run together: "Length: 40cm Stone: ...".
  Rendered as one paragraph that is unreadable, which is what shipped.

  Split them back apart on the "Label: " boundaries. If a description ever
  turns up that does not follow that shape, this returns the single original
  string and the page reads exactly as it does today — degraded, not broken.
*/
const SPEC_BOUNDARY = /(?=\b[A-Z][A-Za-z]*(?: [a-z]+){0,2}:\s)/;

const splitSpecs = (raw?: string): string[] | undefined => {
  if (!raw) return undefined;
  const parts = raw.split(SPEC_BOUNDARY).map((p) => p.trim()).filter(Boolean);
  return parts.length > 1 ? parts : [raw];
};

/** Splits a Shopify listing description into the blurb / tip / details / care blocks. */
const parseDescription = (raw: string) => {
  const text = (raw || "").replace(/You will receive your piece in a Naira Petite box\.?/i, "").trim();
  const tipMatch = text.match(/STYLING TIP:\s*([\s\S]*?)(?=Details\s|Care[A-Z]|$)/i);
  const detailsMatch = text.match(/Details\s+([\s\S]*?)(?=Care[A-Z]|$)/);
  const careMatch = text.match(/Care([A-Z][\s\S]*)$/);
  const blurb = text.split(/STYLING TIP:|Details\s/)[0].trim();
  return {
    blurb: blurb || text,
    stylingTip: tipMatch?.[1]?.trim(),
    details: detailsMatch?.[1]?.trim(),
    care: careMatch?.[1]?.trim(),
  };
};

/** The blurb, tip, specs and care a listing gives, leaving out any it does not. */
const listingCopy = (description: string): Partial<JewelPiece> => {
  const parsed = parseDescription(description);
  const copy: Partial<JewelPiece> = {
    blurb: parsed.blurb,
    stylingTip: parsed.stylingTip,
    details: splitSpecs(parsed.details),
    care: parsed.care,
  };
  return Object.fromEntries(Object.entries(copy).filter(([, value]) => value)) as Partial<JewelPiece>;
};

/** Builds a full piece for a live Shopify listing that isn't in the bundled file.
 * Exported so scripts/generate-jewellery-snapshot.ts can run the SAME mapping
 * ahead of time — the PDP's first paint must be what live would have drawn. */
export const fromShopify = (node: ShopifyProductNode, index: number): JewelPiece => {
  const { lead, sku, availableForSale, choice } = variantFields(node);
  const price = lead ? lead.price : Math.round(Number(node.priceRange.minVariantPrice.amount));
  const compareAtPrice = lead?.compareAtPrice;
  const images = coverFirst(node.handle, productImagesFirst(node));
  const description = normalizeMetalCopy(node.description);
  const parsed = parseDescription(description);

  return {
    handle: node.handle,
    name: node.title,
    category: guessCategory(node),
    sku: sku ?? "",
    number: String(index + 1).padStart(2, "0"),
    price,
    priceLabel: `₹${price.toLocaleString("en-IN")}`,
    compareAtPrice,
    compareAtLabel: compareAtPrice ? `₹${compareAtPrice.toLocaleString("en-IN")}` : undefined,
    variantId: lead?.id ?? "",
    availableForSale,
    image: images[0] ?? "",
    cover: node.leadImage,
    gallery: images,
    galleryAlt: descriptiveAlts(node.title, node.images.edges),
    sizeGuide: sizeGuideOf(node),
    blurb: parsed.blurb,
    description,
    stylingTip: parsed.stylingTip,
    details: splitSpecs(parsed.details),
    care: parsed.care,
    materials: materialsOf(description),
    tags: node.tags,
    ...choice,
  };
};



export const useLiveJewellery = (enabled = true): { jewellery: JewelPiece[]; isLive: boolean; isLoading: boolean } => {
  const { data, isLoading } = useQuery({
    queryKey: ["shopify-products", "jewellery-catalogue"],
    queryFn: () => fetchShopifyProducts(),
    enabled,
    // Stock state must read live, so a piece that sells out in Shopify shows
    // Sold Out here quickly: once the catalogue is 30 s old, coming back to
    // the tab, opening another page or opening the bag reads it again. A page
    // left open re-reads it every 5 minutes, a hidden tab never. Every minute
    // cost a shopper ~70 KB of mobile data (4 MB an hour) per open tab.
    staleTime: 1000 * 30,
    refetchInterval: enabled ? 1000 * 60 * 5 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });

  if (!data?.length) return { jewellery: staticJewellery, isLive: false, isLoading };
  return { jewellery: catalogueFor(data), isLive: true, isLoading: false };
};

/* The catalogue is mapped once per answer from Shopify, for every user of the
   hook. Mapped on each render instead, ~15 components rebuilt all 136 pieces
   on every gallery swipe and Add (16 runs while a product page loaded, long
   tasks of 120–250 ms per swipe on a 4x-slowed phone), and a new array each
   time undid every memo downstream. React Query keeps `data` the same object
   until Shopify's answer actually changes. */
const mapped = new WeakMap<ShopifyProductNode[], JewelPiece[]>();
const catalogueFor = (data: ShopifyProductNode[]): JewelPiece[] => {
  let pieces = mapped.get(data);
  if (!pieces) {
    pieces = liveCatalogue(data);
    mapped.set(data, pieces);
  }
  return pieces;
};

/** The catalogue the site shows, from Shopify's products: the hook's work, for scripts and tests too. */
export const liveCatalogue = (data: ShopifyProductNode[]): JewelPiece[] => {
  const byHandle = new Map(data.map((node) => [node.handle, node]));
  // Only keep pieces that are still live listings in Shopify.
  const merged = staticJewellery
    .filter((piece) => {
      const node = byHandle.get(piece.handle);
      return node ? isJewelleryProduct(node) : false;
    })
    .map((piece) => mergeLive(piece, byHandle.get(piece.handle)));

  // Every other live Naira Petite listing (added in Shopify after the bundled
  // file was generated) is built straight from the API so nothing is missing.
  const known = new Set(merged.map((piece) => piece.handle));
  const extras = data
    .filter((node) => isJewelleryProduct(node) && !known.has(node.handle))
    .map((node, i) => fromShopify(node, merged.length + i));

  const all = [...merged, ...extras];
  return all;
};


export const useLiveJewel = (handle?: string): JewelPiece | undefined => {
  const { jewellery } = useLiveJewellery();
  return jewellery.find((piece) => piece.handle === handle);
};
