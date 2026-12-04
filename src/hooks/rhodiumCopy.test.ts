import { describe, expect, it } from "vitest";
import type { ShopifyProductNode } from "@/lib/shopify";
import { fromShopify } from "./useLiveJewellery";

const node = (description: string): ShopifyProductNode => ({
  id: "gid://shopify/Product/1",
  title: "Crystal Baguette Bracelet — Silver",
  description,
  handle: "crystal-baguette-bracelet-silver",
  productType: "Bracelet",
  vendor: "Naira Petite",
  tags: [],
  availableForSale: true,
  priceRange: { minVariantPrice: { amount: "1299.0", currencyCode: "INR" } },
  images: { edges: [] },
  variants: {
    edges: [{ node: { id: "gid://shopify/ProductVariant/1", title: "Default Title", availableForSale: true, price: { amount: "1299.0", currencyCode: "INR" }, selectedOptions: [] } }],
  },
  options: [],
});

describe("rhodium wording in a listing's sentence", () => {
  /* "silver tone" is never claimed and becomes "rhodium coated"; where the
     listing named the plating as a thing ("in silver tone."), that left
     "…cut in steps, in rhodium coated." on the Silver colour's page. */
  it("drops the stranded 'in' and leaves 'rhodium coated' as an adjective elsewhere", () => {
    const piece = fromShopify(node("Clear light, cut in steps, in silver tone. Each sits in its own silver tone setting."), 0);
    expect(piece.blurb).toBe("Clear light, cut in steps, rhodium coated. Each sits in its own rhodium coated setting.");
  });

  it("keeps an 'in' that goes on to name something", () => {
    expect(fromShopify(node("Set in rhodium coated claws."), 0).blurb).toBe("Set in rhodium coated claws.");
  });
});
