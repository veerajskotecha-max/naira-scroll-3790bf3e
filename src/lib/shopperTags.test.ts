import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { baguetteBraceletSnapshot } from "@/data/baguetteBraceletSnapshot";
import { boldNocturneSetSnapshot } from "@/data/boldNocturneSetSnapshot";
import { jewellerySnapshot } from "@/data/jewellerySnapshot";
import { squareBraceletSnapshot } from "@/data/squareBraceletSnapshot";
import { isAdjustableRing } from "@/data/ringFit";
import { isPreorder } from "@/lib/pairings";
import { savedShopJson } from "@/lib/savedShop";
import { searchPieces } from "@/lib/search";
import { toneKeys } from "@/lib/tone";
import { shopperTags, withShopperTags } from "./shopperTags";

const piece = (over: Partial<JewelPiece>) =>
  ({ handle: "a-piece", name: "A Piece", category: "Rings", price: 999, priceLabel: "₹999", image: "https://cdn.shopify.com/a.jpg", gallery: [], options: [], materials: "", blurb: "", ...over }) as unknown as JewelPiece;
const FILED = ["Some Maker", "Edition Nine", "18k Gold Tone Plated", "Tennis"];

describe("tags that may leave Shopify", () => {
  it("drops the shop's own filing and keeps the words about a piece", () => {
    expect(shopperTags(FILED)).toEqual(["18k Gold Tone Plated", "Tennis"]);
    expect(shopperTags(undefined)).toEqual([]);
  });
  it("keeps every tag the shop's own code reads", () => {
    const adjusts = withShopperTags(piece({ tags: ["Some Maker", "Adjustable"] }));
    expect(isAdjustableRing(adjusts)).toBe(true);
    expect(isPreorder(withShopperTags(piece({ tags: ["pre-order"] })))).toBe(true);
    for (const tags of [["18k Gold Tone Plated"], ["Rhodium Silver Tone Plated"], ["Rhodium Plated"], ["Silver Tone"], ["Rose Gold Tone"], ["Pearl"]]) {
      expect(toneKeys(piece({ tags })).length, tags[0]).toBeGreaterThan(0);
      expect(toneKeys(withShopperTags(piece({ tags })))).toEqual(toneKeys(piece({ tags })));
    }
  });
  it("writes none of it into a page's saved copy", () => {
    const saved = savedShopJson({ page: "/jewellery", total: 1, cards: [{ piece: piece({ tags: FILED }) }] });
    expect(saved).toContain("Tennis");
    expect(saved).not.toMatch(/Some Maker|Edition Nine/);
  });
  it("finds no piece by it", () => {
    const pieces = [piece({ tags: FILED })];
    expect(searchPieces(pieces, "some maker")).toEqual([]);
    expect(searchPieces(pieces, "tennis")).toHaveLength(1);
  });
  /* The first-paint files are made by scripts from the live listings. */
  it("is in none of the first-paint files", () => {
    for (const p of [...jewellerySnapshot, ...baguetteBraceletSnapshot, ...squareBraceletSnapshot, ...boldNocturneSetSnapshot]) {
      expect(shopperTags(p.tags), p.handle).toEqual(p.tags ?? []);
    }
  });
});
