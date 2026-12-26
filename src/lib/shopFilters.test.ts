import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { menuOccasions } from "@/data/navigation";
import { cleanTag, fitsWords, SHOP_WORDS, tagOf, wordsIn } from "./shopFilters";

const piece = (name: string, category: JewelPiece["category"], tags: string[] = []) =>
  ({ handle: name.toLowerCase().replace(/\W+/g, "-"), name, category, tags, price: 999, availableForSale: true }) as unknown as JewelPiece;
const words = (p: JewelPiece) => SHOP_WORDS.filter((word) => word.group !== "occasion" && word.fits(p)).map((word) => word.key);

/* On 26 Dec 2026 a supplier's name stood among the styles, because every
   Shopify tag could be one. */
describe("only the shop's own words", () => {
  it("does not know a tag that is the shop's own filing", () => {
    for (const filed of ["Some Maker", "SOMEMAKER", "Edition Nine", "not-for-sale", "Demi Fine", "18k Gold Tone Plated"]) {
      expect(wordsIn(filed), filed).toEqual([]);
      expect(cleanTag(filed), filed).toBeNull();
    }
  });
  it("keeps the words it knows out of a link that carries others", () => {
    expect(cleanTag("Some Maker,studs,Edition Nine")).toBe("Studs");
    expect(cleanTag(null)).toBeNull();
    expect(cleanTag(" , ")).toBeNull();
  });
  it("still opens a link made from the former tags", () => {
    expect(cleanTag("Tennis")).toBe("Tennis");
    expect(cleanTag("Heart")).toBe("Hearts");
    expect(cleanTag("Huggies")).toBe("Hoops");
    expect(cleanTag("Adjustable")).toBe("Adjustable");
    expect(cleanTag("Waterproof")).toBe("Waterproof");
  });
  it("knows every occasion the menu links to", () => {
    const tags = menuOccasions.map(({ to }) => new URL(to, "https://example.com").searchParams.get("tag")).filter(Boolean);
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) expect(cleanTag(tag)).toBe(tag);
  });
  it("writes a choice the way it reads it", () => {
    for (const word of SHOP_WORDS) expect(wordsIn(tagOf([word]))).toEqual([word]);
    expect(tagOf([])).toBeNull();
  });
});

describe("what a word finds", () => {
  it("reads the name, as Shopify tags few pieces with their shape", () => {
    expect(words(piece("Twin Heart Studs", "Earrings"))).toEqual(["Studs", "Hearts"]);
    expect(words(piece("Bold Dome Huggies", "Earrings"))).toEqual(["Hoops"]);
    expect(words(piece("Rivière Classique Bracelet", "Bracelets"))).toEqual(["Tennis"]);
    expect(words(piece("Clover Drop Pendant Necklace", "Necklaces"))).toEqual(["Pendants", "Clovers"]);
    expect(words(piece("Bow and Heart Gift Set", "Necklaces"))).toEqual(["Sets", "Hearts", "Bows"]);
    expect(words(piece("Crystal Pear Ear Cuff", "Earrings"))).toEqual(["Ear cuffs"]);
    expect(words(piece("Silk Mesh Cuff", "Bracelets"))).toEqual(["Bangles"]);
  });
  it("keeps a word to the kind of piece it means", () => {
    expect(words(piece("Rivière Hoops - Silver", "Earrings"))).toEqual(["Hoops"]);
    expect(words(piece("Chain Drop Dome Ring", "Rings"))).toEqual([]);
    expect(words(piece("Bow Pear Drop Necklace", "Necklaces"))).toEqual(["Bows"]);
  });
  it("reads a tag where the name says nothing", () => {
    expect(words(piece("Navy Baguette Bracelet", "Bracelets", ["Tennis"]))).toEqual(["Tennis"]);
    expect(words(piece("Halo Curve Ring", "Rings", [" adjustable "]))).toContain("Adjustable");
  });
  it("promises water to no piece Shopify does not", () => {
    expect(words(piece("Waterproof Studs", "Earrings"))).toEqual(["Studs"]);
    expect(words(piece("Plain Studs", "Earrings", ["Waterproof"]))).toEqual(["Studs", "Waterproof"]);
  });
  it("takes any word of a group, and every group", () => {
    const heartStuds = piece("Molten Heart Studs", "Earrings");
    const studs = piece("Framed Marquise Studs", "Earrings");
    const heartHoops = piece("Heart Solitaire Huggies", "Earrings");
    const chosen = (tag: string) => [heartStuds, studs, heartHoops].filter((p) => fitsWords(p, wordsIn(tag))).map((p) => p.name);
    expect(chosen("Studs,Hoops")).toHaveLength(3);
    expect(chosen("Studs,Hearts")).toEqual(["Molten Heart Studs"]);
    expect(chosen("Studs,Hoops,Hearts")).toEqual(["Molten Heart Studs", "Heart Solitaire Huggies"]);
  });
});
