import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { TONES, TONE_ORDER, isToneKey, markFill, toneCounts, toneKeyOf, toneKeys, toneOf, toneOfValue, toneVars, valueForTone } from "./tone";

/* PREVIEW ONLY (look "c", lib/look.ts): the colour a piece is, read from what
   the shop says about it and never from a photograph. */
const piece = (p: Partial<JewelPiece> & Pick<JewelPiece, "name">): JewelPiece => ({
  handle: p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  category: "Rings",
  sku: "",
  number: "",
  price: 999,
  priceLabel: "₹999",
  variantId: "gid://shopify/ProductVariant/1",
  availableForSale: true,
  image: "",
  blurb: "",
  materials: "",
  ...p,
});
const GOLD = ["18k Gold Tone Plated"];
const metals = piece({
  name: "Mesh Band Ring",
  tags: GOLD,
  options: [{ name: "Metal", values: ["Gold", "Silver"] }],
  variants: [
    { id: "g", title: "Gold", availableForSale: true, price: 999, options: { Metal: "Gold" } },
    { id: "s", title: "Silver", availableForSale: true, price: 999, options: { Metal: "Silver" } },
  ],
});
const stones = piece({
  name: "Baguette Huggies",
  tags: GOLD,
  options: [{ name: "Stone", values: ["Ruby", "Crystal", "Emerald"] }],
  variants: ["Ruby", "Crystal", "Emerald"].map((value) => ({ id: value, title: value, availableForSale: true, price: 1199, options: { "Stone": value } })),
});

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const IVORY = "#FBF3EC";
const INK = "#1A1614";

describe("a colour's words and grounds can be read", () => {
  it.each(Object.values(TONES))("$label: its words on ivory and on its own wash, and the text set on it", (tone) => {
    expect(contrast(tone.deep, IVORY)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tone.deep, tone.wash)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tone.on, tone.fill)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(INK, tone.wash)).toBeGreaterThanOrEqual(7);
  });

  it("names colours, never gemstones: the stones are cubic zirconia", () => {
    for (const tone of Object.values(TONES)) expect(tone.label).not.toMatch(/emerald|ruby|sapphire|amethyst|diamond|onyx|garnet/i);
  });

  it("draws a metal, a pearl and a clear stone in the look's one colour, a coloured stone in its listing's shade", () => {
    expect(markFill("Gold")).toBe(TONES.gold.fill);
    expect(markFill("18K Gold Finish")).toBe(TONES.gold.fill);
    expect(markFill("Silver")).toBe(TONES.silver.fill);
    expect(markFill("Rose Gold")).toBe(TONES.rose.fill);
    expect(markFill("Crystal")).toBe(TONES.clear.fill);
    expect(markFill("Emerald")).toBe("#1f7a4d");
    expect(markFill("Light Amethyst")).toBe("#b9a0d6");
    expect(markFill("Noir")).toBe(TONES.black.fill);
    expect(markFill("Something else")).toBe(TONES.gold.fill);
  });

  it("hands a colour to the stylesheet as five custom properties", () => {
    expect(toneVars(TONES.green)).toEqual({ "--tn": "#1F7A4D", "--tn-line": "#1F7A4D", "--tn-deep": "#1A6641", "--tn-wash": "#E1EEE6", "--tn-on": IVORY });
  });
});

describe("the colour a piece is", () => {
  it("reads a colour word in the name", () => {
    expect(toneKeyOf(piece({ name: "Verdant Halo Ring", tags: GOLD }))).toBe("green");
    expect(toneKeyOf(piece({ name: "Rouge Solitaire Ring", tags: GOLD }))).toBe("red");
    expect(toneKeyOf(piece({ name: "Lilac Papillon Ring", tags: GOLD }))).toBe("violet");
    expect(toneKeyOf(piece({ name: "Noir Drop Earrings", tags: GOLD }))).toBe("black");
    expect(toneKeyOf(piece({ name: "Blush Baguette Bracelet", tags: GOLD }))).toBe("pink");
  });

  it("does not take a shape for a colour", () => {
    expect(toneKeyOf(piece({ name: "Emerald-cut Solitaire Ring", tags: GOLD }))).toBe("gold");
    expect(toneKeyOf(piece({ name: "Emerald Cut Halo Ring", tags: ["Rhodium Silver Tone Plated"] }))).toBe("silver");
  });

  it("reads a pearl from its tag, and files the piece under its metal too", () => {
    const pearl = piece({ name: "Torsade Cuff", tags: ["Pearl", ...GOLD] });
    expect(toneKeyOf(pearl)).toBe("pearl");
    expect(toneKeys(pearl)).toEqual(["gold", "pearl"]);
  });

  it("falls back to the metal: the end of the name, the name, then the plating tag", () => {
    expect(toneKeyOf(piece({ name: "Crystal Filament Bracelet — Rose Tone", tags: GOLD }))).toBe("rose");
    expect(toneKeyOf(piece({ name: "Woven Gold Hoops" }))).toBe("gold");
    expect(toneKeyOf(piece({ name: "Cushion Halo Ring", tags: ["Rhodium Silver Tone Plated"] }))).toBe("silver");
    expect(toneKeyOf(piece({ name: "Petal Studs", tags: ["Rose Gold Tone"] }))).toBe("rose");
  });

  it("follows the colour a card or a page is showing", () => {
    expect(toneKeyOf(metals)).toBe("gold");
    expect(toneKeyOf(metals, "Silver")).toBe("silver");
    expect(toneKeyOf({ ...metals, colour: { option: "Metal", value: "Silver" } })).toBe("silver");
    expect(toneKeyOf(stones, "Ruby")).toBe("red");
    expect(toneKeyOf(stones, "Emerald")).toBe("green");
  });

  it("lets the metal speak for a clear stone", () => {
    expect(toneKeyOf(stones, "Crystal")).toBe("gold");
    expect(toneKeyOf(piece({ name: "Crystal Tennis Bracelet", tags: ["Rhodium Plated"] }))).toBe("silver");
  });

  it("keeps the brand's gold, and files the piece nowhere, when the shop says nothing", () => {
    const unknown = piece({ name: "Heartbead Bracelet" });
    expect(toneKeyOf(unknown)).toBeNull();
    expect(toneOf(unknown)).toBe(TONES.gold);
    expect(toneKeys(unknown)).toEqual([]);
  });
});

describe("the colour rail", () => {
  it("files a piece under every colour it is sold in, never under Clear", () => {
    expect(toneKeys(metals)).toEqual(["gold", "silver"]);
    expect(toneKeys(stones)).toEqual(["gold", "green", "red"]);
    expect(toneKeys(piece({ name: "Rose Verdant Band", tags: ["Rose Gold Tone"] }))).toEqual(["rose", "green"]);
    expect(TONE_ORDER).not.toContain("clear");
  });

  it("counts each piece once in a colour, in the rail's own order", () => {
    const counts = toneCounts([metals, stones, piece({ name: "Verdant Halo Ring", tags: GOLD }), { ...stones }]);
    expect(counts.map(({ tone, count }) => [tone.key, count])).toEqual([
      ["gold", 3],
      ["silver", 1],
      ["green", 2],
      ["red", 1],
    ]);
  });

  it("finds the value that shows a piece in a colour", () => {
    expect(valueForTone(metals, "silver")).toBe("Silver");
    expect(valueForTone(stones, "green")).toBe("Emerald");
    expect(valueForTone(stones, "blue")).toBeUndefined();
  });

  it("reads option values, and knows a colour from any other word in a link", () => {
    expect(toneOfValue("Rose Gold")).toBe("rose");
    expect(toneOfValue("Royal Blue")).toBe("blue");
    expect(toneOfValue("Aquamarine")).toBe("aqua");
    expect(toneOfValue("Confetti")).toBeNull();
    expect(isToneKey("green")).toBe(true);
    expect(isToneKey("emerald")).toBe(false);
    expect(isToneKey(null)).toBe(false);
    expect(isToneKey("toString")).toBe(false);
  });
});
