import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { STONE_CROPS } from "./stoneCrops";
import { existsSync } from "node:fs";
import { TONE_ORDER } from "./tone";
import { colourMark, ownMark, pieceMark, stoneCrop, swatchFor, tonePhoto } from "./stonePhoto";

const CDN = "https://cdn.shopify.com/s/files/1/0680/9606/5698/files/";
const [known] = Object.keys(STONE_CROPS);
const [left, top, side] = STONE_CROPS[known];

const piece = (over: Partial<JewelPiece>): JewelPiece =>
  ({ handle: "p", name: "Piece", image: `${CDN}plain.jpg?v=1`, price: 999, priceLabel: "₹999", tags: [], ...over }) as unknown as JewelPiece;

describe("stoneCrop: a photo cut close on its stone", () => {
  it("asks the shop's image service for the square on file, and keeps the photo's own version", () => {
    const cut = new URL(stoneCrop(`${CDN}${known}?v=42`)!);
    expect(cut.origin + cut.pathname).toBe(`${CDN}${known}`);
    expect(Object.fromEntries(cut.searchParams)).toEqual({
      v: "42",
      width: String(Math.min(96, side)),
      height: String(Math.min(96, side)),
      crop: "region",
      crop_left: String(left),
      crop_top: String(top),
      crop_width: String(side),
      crop_height: String(side),
    });
  });

  it("never asks for more pixels than the square holds", () => {
    const cut = new URL(stoneCrop(`${CDN}${known}?v=1`, 4000)!);
    expect(cut.searchParams.get("width")).toBe(String(side));
  });

  it("has nothing for a photo with no square, a photo from elsewhere, or no photo", () => {
    expect(stoneCrop(`${CDN}never-heard-of-it.jpg?v=1`)).toBeUndefined();
    expect(stoneCrop(`https://example.com/${known}`)).toBeUndefined();
    expect(stoneCrop(undefined)).toBeUndefined();
    expect(stoneCrop("not a url")).toBeUndefined();
  });

  it("every square on file is whole numbers inside a photo, and big enough to show", () => {
    for (const [file, [l, t, s]] of Object.entries(STONE_CROPS)) {
      expect(file).toMatch(/\.(jpe?g|png|webp)$/i);
      expect([l, t, s].every((n) => Number.isInteger(n) && n >= 0), file).toBe(true);
      expect(s, file).toBeGreaterThanOrEqual(40);
    }
  });
});

describe("the mark of a colour and of a piece", () => {
  it("a colour has a general swatch; an unknown colour has none", () => {
    expect(tonePhoto("green")).toBe("/look/stones/green.jpg");
    expect(tonePhoto("pearl")).toBe("/look/stones/pearl.jpg");
    expect(tonePhoto(null)).toBeUndefined();
  });

  it("every colour's swatch is a file the site really serves", () => {
    for (const photo of [...TONE_ORDER.map(tonePhoto), swatchFor("Lavender")]) {
      expect(photo).toBeDefined();
      expect(existsSync(`public${photo}`), photo).toBe(true);
    }
  });

  it("a lilac stone is not shown as a deep violet one", () => {
    expect(swatchFor("Lavender")).toBe("/look/stones/lilac.jpg");
    expect(swatchFor("Amethyst")).toBe("/look/stones/violet.jpg");
    expect(pieceMark(piece({ name: "Lilac Papillon Ring" }), undefined, "violet")).toBe("/look/stones/lilac.jpg");
    /* The word in a name never overrules the colour a piece is filed under. */
    expect(pieceMark(piece({ name: "Lilac Hour Chain" }), undefined, "gold")).toBe("/look/stones/gold.jpg");
    expect(swatchFor("Marigold Dream")).toBeUndefined();
  });

  const coloured = piece({
    options: [{ name: "Stone", values: ["Ruby", "Emerald"] }],
    variants: [
      { id: "1", price: 999, availableForSale: true, options: { Stone: "Ruby" }, image: `${CDN}${known}?v=7` },
      { id: "2", price: 999, availableForSale: true, options: { Stone: "Emerald" }, image: `${CDN}emerald-no-square.jpg?v=7` },
    ],
  } as unknown as Partial<JewelPiece>);

  it("a colour with a square is its own photo, cut close; one without is the colour's general swatch", () => {
    expect(colourMark(coloured, "Ruby")).toContain(`${known}?v=7`);
    expect(colourMark(coloured, "Ruby")).toContain("crop=region");
    expect(colourMark(coloured, "Emerald")).toBe("/look/stones/green.jpg");
  });

  it("a piece sold one way is marked by a photo of its own, wherever it is in the gallery", () => {
    expect(ownMark(piece({ gallery: [`${CDN}plain.jpg?v=1`, `${CDN}${known}?v=3`] }))).toContain(`${known}?v=3`);
    expect(ownMark(piece({}))).toBeUndefined();
  });

  it("a piece in a bag: the colour chosen, else itself, else the colour it is filed under", () => {
    expect(pieceMark(coloured, "Ruby", "red")).toContain("crop=region");
    expect(pieceMark(coloured, "Emerald", "green")).toBe("/look/stones/green.jpg");
    /* Before the catalogue arrives there is only the line's own colour word. */
    expect(pieceMark(undefined, "Silver", "silver")).toBe("/look/stones/silver.jpg");
    expect(pieceMark(undefined, undefined, "gold")).toBe("/look/stones/gold.jpg");
    expect(pieceMark(piece({ gallery: [`${CDN}${known}?v=3`] }), undefined, "gold")).toContain("crop=region");
  });
});
