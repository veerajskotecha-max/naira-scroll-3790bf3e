import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { JewelPiece } from "@/data/jewellery";
import { NOCTURNE_HANDLES } from "@/data/boldNocturneSet";
import { boldNocturneSetSnapshot } from "@/data/boldNocturneSetSnapshot";
import { offerLine, orderSet, paramsForView, setTotal, viewOf, withCatalogue } from "./boldNocturneSet";

const piece = (handle: string, price: number, availableForSale = true) =>
  ({ handle, name: handle, price, availableForSale, category: "Bracelets" }) as unknown as JewelPiece;
const drops = piece("bold-nocturne-drops", 1299);
const bracelet = piece("bold-nocturne-bracelet", 1599);
const chain = piece("bold-nocturne-chain", 1799);
const handles = (pieces: JewelPiece[]) => pieces.map((p) => p.handle);

describe("the set's first-paint copy", () => {
  /* The set view must draw all three pieces before Shopify answers; a piece
     missing here is a gap in the advert's landing for every slow phone. */
  it("holds every piece of the set, in the set's order, each buyable with a variant", () => {
    expect(handles(boldNocturneSetSnapshot)).toEqual([...NOCTURNE_HANDLES]);
    for (const p of boldNocturneSetSnapshot) {
      expect(p.variantId).toMatch(/^gid:\/\/shopify\/ProductVariant\//);
      expect(p.image).toMatch(/cdn\.shopify\.com/);
    }
  });

  /* The 500 KB catalogue snapshot would ride along in this page's code and
     undo the point of a light advert landing. */
  it("is small, and neither the page nor its data imports the catalogue snapshot", () => {
    const read = (file: string) => readFileSync(resolve(__dirname, "..", file), "utf8");
    expect(read("data/boldNocturneSetSnapshot.ts").length).toBeLessThan(40_000);
    expect(boldNocturneSetSnapshot.every((p) => p.description === undefined)).toBe(true);
    for (const file of ["pages/BoldNocturneSet.tsx", "hooks/useBoldNocturneSet.ts", "lib/boldNocturneSet.ts", "data/boldNocturneSet.ts"]) {
      expect(read(file)).not.toMatch(/jewellerySnapshot/);
    }
  });
});

describe("the set's price together", () => {
  /* Typed figures drift from the checkout; promo.ts's resolver and rounding
     are what the bag and Fastrr charge. Three pieces take BUY3's extra 20%. */
  it("is the three prices and promo.ts's three-piece figure", () => {
    expect(setTotal([drops, bracelet, chain])).toEqual({ full: 4697, rate: 0.2, withOffer: 3758 });
  });

  /* A set with a piece nobody can buy must not be priced as a set. */
  it("is not given while a piece is sold out or missing", () => {
    expect(setTotal([drops, piece("bold-nocturne-bracelet", 1599, false), chain])).toBeNull();
    expect(setTotal([drops, chain])).toBeNull();
  });
});

describe("the set's stock", () => {
  it("keeps the set's order with sold-out pieces after the buyable ones", () => {
    const soldDrops = piece("bold-nocturne-drops", 1299, false);
    expect(handles(orderSet([chain, soldDrops, bracelet]))).toEqual(["bold-nocturne-bracelet", "bold-nocturne-chain", "bold-nocturne-drops"]);
  });

  /* The catalogue (opened from another view) can be newer than the set's own
     answer: a piece it reads sold out or unlisted must not stay buyable. */
  it("lets the catalogue's sold out or unlisted win over an older in-stock answer", () => {
    const catalogue = [drops, piece("bold-nocturne-bracelet", 1599, false)];
    const merged = withCatalogue([drops, bracelet, chain], catalogue);
    expect(handles(merged)).toEqual(["bold-nocturne-drops", "bold-nocturne-bracelet"]);
    expect(merged.find((p) => p.handle === "bold-nocturne-bracelet")?.availableForSale).toBe(false);
    expect(withCatalogue([drops, bracelet, chain], null)).toHaveLength(3);
  });
});

describe("the page's words and address", () => {
  /* The owner's rule of 25 Nov 2026: the offer is always said as "extra". */
  it("says the offer from QUANTITY_OFFERS, as extra", () => {
    expect(offerLine()).toBe("Buy 2, extra 10% off · Buy 3, extra 20% off");
  });

  it("reads only the two catalogue views, anything else is the set", () => {
    expect(viewOf(null)).toBe("set");
    expect(viewOf("bestsellers")).toBe("bestsellers");
    expect(viewOf("all")).toBe("all");
    expect(viewOf("edit")).toBe("set");
  });

  /* An advert's utm_* and fbclid lost on a view switch is a visit Meta and
     the shop's reports can no longer tie to the advert. */
  it("keeps the advert's query and drops the last view's filters on a switch", () => {
    const now = new URLSearchParams("utm_source=meta&utm_campaign=wear-both&fbclid=abc&view=all&category=Rings&sort=price-asc&under=1500");
    expect(paramsForView(now, "bestsellers").toString()).toBe("utm_source=meta&utm_campaign=wear-both&fbclid=abc&view=bestsellers");
    expect(paramsForView(now, "set").toString()).toBe("utm_source=meta&utm_campaign=wear-both&fbclid=abc");
  });
});
