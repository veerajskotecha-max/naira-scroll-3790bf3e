import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { CHAIN_GIFT } from "./giftOffer";
import { QUANTITY_OFFERS } from "./promo";
import { STACK_SETTINGS, bagSuggestions, chainShort, lineMark, offerAtSetting, offeredAs, stackLines, stackUnits } from "./showBag";
import { STONE_CROPS } from "./stoneCrops";
import { TONES, markFill } from "./tone";

/* PREVIEW ONLY (look "c", lib/look.ts): what the Showpiece bag and the row of
   stones are drawn from. Nothing here prices anything. */
const GOLD = ["18k Gold Tone Plated"];
const piece = (handle: string, name: string, category: JewelPiece["category"], price: number, extra: Partial<JewelPiece> = {}): JewelPiece => ({
  handle,
  name,
  category,
  sku: "",
  number: "1",
  price,
  priceLabel: `₹${price}`,
  variantId: `gid://shopify/ProductVariant/${handle}`,
  availableForSale: true,
  image: `https://cdn.shopify.com/${handle}.jpg`,
  blurb: "",
  materials: "18k gold plated · surgical stainless steel",
  tags: GOLD,
  ...extra,
});
const line = (id: string, name: string, quantity = 1, selectedOptions?: Array<{ name: string; value: string }>) => ({ id, name, quantity, selectedOptions });

/* Ruby leads the listing and is sold out; each stone has its own photograph. */
const cdn = (file: string) => `https://cdn.shopify.com/${file}.jpg`;
const huggies = piece("baguette-huggies", "Baguette Huggies", "Earrings", 1199, {
  image: cdn("huggies-crystal"),
  options: [{ name: "Stone", values: ["Ruby", "Crystal", "Emerald"] }],
  variants: [
    { id: "Ruby", title: "Ruby", availableForSale: false, price: 1199, options: { Stone: "Ruby" }, image: cdn("huggies-ruby") },
    { id: "Crystal", title: "Crystal", availableForSale: true, price: 1199, options: { Stone: "Crystal" }, image: cdn("huggies-crystal") },
    { id: "Emerald", title: "Emerald", availableForSale: true, price: 1299, options: { Stone: "Emerald" }, image: cdn("huggies-emerald") },
  ],
});
const mesh = piece("mesh-band-ring", "Mesh Band Ring", "Rings", 999, {
  options: [{ name: "Metal", values: ["Gold", "Silver"] }],
  variants: ["Gold", "Silver"].map((value) => ({ id: value, title: value, availableForSale: true, price: 999, options: { Metal: value } })),
});
const pearl = piece("baroque-shell-bracelet", "Baroque Shell Bracelet", "Bracelets", 1499, { tags: [...GOLD, "Pearl"] });

describe("lineMark: the mark a bag line is drawn with", () => {
  it("a coloured stone is a stone in the shade it was bought in", () => {
    const mark = lineMark(line("baguette-huggies", "Baguette Huggies", 1, [{ name: "Stone", value: "Emerald" }]), huggies);
    expect(mark).toEqual({ kind: "stone", fill: markFill("Emerald"), tone: TONES.green, photo: "/look/stones/green.jpg" });
  });

  it("a clear stone leaves the metal to speak", () => {
    const mark = lineMark(line("baguette-huggies", "Baguette Huggies", 1, [{ name: "Stone", value: "Crystal" }]), huggies);
    /* The page around it is the metal's; the photograph is the clear stone itself. */
    expect(mark).toEqual({ kind: "metal", fill: TONES.gold.fill, tone: TONES.gold, photo: "/look/stones/clear.jpg" });
  });

  it("a metal choice is a band of that metal", () => {
    const mark = lineMark(line("mesh-band-ring", "Mesh Band Ring", 1, [{ name: "Metal", value: "Silver" }]), mesh);
    expect(mark).toEqual({ kind: "metal", fill: TONES.silver.fill, tone: TONES.silver, photo: "/look/stones/silver.jpg" });
  });

  it("a pearl piece is a pearl", () => {
    expect(lineMark(line("baroque-shell-bracelet", "Baroque Shell Bracelet"), pearl)).toEqual({ kind: "pearl", fill: TONES.pearl.fill, tone: TONES.pearl, photo: "/look/stones/pearl.jpg" });
  });

  it("reads the line's own words before the catalogue arrives", () => {
    expect(lineMark(line("woven-gold-hoops", "Woven Gold Hoops")).tone).toBe(TONES.gold);
    const band = lineMark(line("baguette-eternity-band", "Baguette Eternity Band", 1, [{ name: "Size", value: "US 6" }, { name: "Stone colour", value: "Amethyst" }]));
    expect(band).toEqual({ kind: "stone", fill: markFill("Amethyst"), tone: TONES.violet, photo: "/look/stones/violet.jpg" });
  });

  it("a size or a month is never read as a colour", () => {
    const sized = lineMark(line("mesh-band-ring", "Mesh Band Ring", 1, [{ name: "Ring size", value: "Blue 7" }]));
    expect(sized.tone).toBe(TONES.gold);
  });

  it("is the brand's gold when the shop says nothing of the colour", () => {
    expect(lineMark(line("kiss-knot-bangle", "Kiss Knot Bangle"))).toEqual({ kind: "metal", fill: TONES.gold.fill, tone: TONES.gold, photo: "/look/stones/gold.jpg" });
  });

  it("is shown as the piece's own photograph, cut close on its stone, when there is a square for it", () => {
    const [file] = Object.keys(STONE_CROPS);
    const own = `https://cdn.shopify.com/s/files/1/0000/files/${file}?v=9`;
    const stones = piece("baguette-huggies", "Baguette Huggies", "Earrings", 1199, {
      image: own,
      options: [{ name: "Stone", values: ["Emerald", "Ruby"] }],
      variants: [
        { id: "Emerald", title: "Emerald", availableForSale: true, price: 1199, options: { Stone: "Emerald" }, image: own },
        { id: "Ruby", title: "Ruby", availableForSale: true, price: 1199, options: { Stone: "Ruby" }, image: cdn("huggies-ruby") },
      ],
    });
    const chosen = lineMark(line("baguette-huggies", "Baguette Huggies", 1, [{ name: "Stone", value: "Emerald" }]), stones).photo;
    expect(chosen).toContain(`${file}?v=9`);
    expect(chosen).toContain("crop=region");
    /* A piece sold one way: any photo of its own with a square. */
    const plain = piece("emerald-line-bracelet", "Emerald Line Bracelet", "Bracelets", 1499, { image: cdn("no-square"), gallery: [cdn("no-square"), own] });
    expect(lineMark(line("emerald-line-bracelet", "Emerald Line Bracelet"), plain).photo).toContain("crop=region");
  });
});

describe("the row of settings", () => {
  it("has one setting for each piece up to the richest step", () => {
    expect(STACK_SETTINGS).toBe(QUANTITY_OFFERS[QUANTITY_OFFERS.length - 1].minQuantity);
    expect(offerAtSetting(1)).toBeNull();
    expect(offerAtSetting(2)).toBe(QUANTITY_OFFERS[0]);
    expect(offerAtSetting(3)).toBe(QUANTITY_OFFERS[1]);
  });

  it("stackUnits: one mark for each piece, a line of two counted twice, no more than the row holds", () => {
    const byHandle = new Map([huggies, mesh, pearl].map((p) => [p.handle, p]));
    const units = stackUnits(
      [
        line("baguette-huggies", "Baguette Huggies", 2, [{ name: "Stone", value: "Ruby" }]),
        line("baroque-shell-bracelet", "Baroque Shell Bracelet"),
        line("mesh-band-ring", "Mesh Band Ring", 1, [{ name: "Metal", value: "Silver" }]),
      ],
      byHandle,
    );
    expect(units.map((u) => u.tone.key)).toEqual(["red", "red", "pearl"]);
    expect(stackUnits([], byHandle)).toEqual([]);
  });

  it("stackLines: the first line reaches the last filled setting; the second runs on to the gift only once every setting is filled", () => {
    expect(stackLines(0, 0, false)).toEqual({ filled: 0, pieces: 0, toGift: 0 });
    expect(stackLines(1, 899, false)).toEqual({ filled: 1, pieces: 0, toGift: 0 });
    expect(stackLines(2, 2968, false)).toEqual({ filled: 2, pieces: 0.5, toGift: 0 });
    expect(stackLines(3, 3478, false)).toEqual({ filled: 3, pieces: 1, toGift: 3478 / CHAIN_GIFT.minimum });
    expect(stackLines(5, 5076, true)).toEqual({ filled: 3, pieces: 1, toGift: 1 });
    /* Two dear pieces earn the gift before the third setting is filled. */
    expect(stackLines(2, 4003, true)).toEqual({ filled: 2, pieces: 0.5, toGift: 0 });
  });

  it("chainShort: whole rupees still to go, never less than none", () => {
    expect(chainShort(3478)).toBe(522);
    expect(chainShort(3999.5)).toBe(1);
    expect(chainShort(4000)).toBe(0);
    expect(chainShort(5076)).toBe(0);
  });
});

/* Handles the shop holds in deep stock (lib/pairings DEEP_STOCK), so the
   picker may offer them. */
const bracelet = piece("prism-riviere-bracelet", "Prism Rivière Bracelet", "Bracelets", 2399);
const hoops = piece("woven-gold-hoops", "Woven Gold Hoops", "Earrings", 1049);
const studs = piece("petal-flower-studs", "Petal Flower Studs", "Earrings", 1299);
const necklace = piece("bold-nocturne-chain", "Bold Nocturne Chain", "Necklaces", 1899);
const bangle = piece("kiss-knot-bangle", "Kiss Knot Bangle", "Bracelets", 1599);
const chain = piece("toggle-link-chain", "Toggle Link Chain", "Necklaces", 999);
const ring = piece("cushion-halo-ring", "Cushion Halo Ring", "Rings", 1499);
const catalogue = [
  bracelet,
  hoops,
  huggies,
  studs,
  necklace,
  bangle,
  chain,
  ring,
  piece("shallow-stock-necklace", "Shallow Stock Necklace", "Necklaces", 1299),
  piece("marquise-drop-choker", "Marquise Drop Choker", "Necklaces", 1799, { tags: [...GOLD, "Pre-order"] }),
  piece("fine-tennis-bracelet", "Fine Tennis Bracelet", "Bracelets", 2199, { options: [{ name: "Size", values: ["S", "M"] }] }),
  piece("duo-link-necklace", "Duo Link Necklace", "Necklaces", 1699, { availableForSale: false }),
];
const handles = (pieces: JewelPiece[]) => pieces.map((p) => p.handle);

describe("offeredAs: a suggestion is offered in one colour, and is that colour throughout", () => {
  it("a piece sold one way is offered as it is", () => {
    expect(offeredAs(hoops)).toEqual({ variant: undefined, colour: undefined, image: hoops.image, price: 1049, to: "/jewellery/woven-gold-hoops", mark: undefined });
  });

  it("a piece sold in stones is offered in the one pictured: its photograph, its price, its page, its mark", () => {
    const offered = offeredAs(huggies);
    expect(offered.variant?.id).toBe("Crystal");
    expect(offered).toMatchObject({ colour: "Crystal", image: cdn("huggies-crystal"), price: 1199, to: "/jewellery/baguette-huggies?colour=crystal" });
    /* A clear stone leaves the metal to speak. */
    expect(offered.mark).toEqual({ kind: "metal", fill: TONES.gold.fill, tone: TONES.gold, photo: "/look/stones/clear.jpg" });
  });

  it("in the colour already chosen in the bag, when it can be bought in it", () => {
    const offered = offeredAs(huggies, { Stone: "Emerald", Size: "US 6" });
    expect(offered.variant?.id).toBe("Emerald");
    expect(offered).toMatchObject({ colour: "Emerald", image: cdn("huggies-emerald"), price: 1299, to: "/jewellery/baguette-huggies?colour=emerald" });
    expect(offered.mark).toEqual({ kind: "stone", fill: markFill("Emerald"), tone: TONES.green, photo: "/look/stones/green.jpg" });
  });

  it("never in a colour that cannot be bought", () => {
    expect(offeredAs(huggies, { Stone: "Ruby" }).variant?.id).toBe("Crystal");
  });
});

describe("bagSuggestions: the pieces offered beside the bag", () => {
  it("offers nothing to an empty bag", () => {
    expect(bagSuggestions([], catalogue)).toEqual([]);
  });

  it("leads with the hoops and offers one of each kind before a second of any", () => {
    const picks = bagSuggestions(["cushion-halo-ring"], catalogue);
    expect(picks).toHaveLength(3);
    expect(picks[0].handle).toBe("woven-gold-hoops");
    expect(new Set(picks.map((p) => p.category === "Earrings" ? (/hoop|huggie/i.test(p.name) ? "hoops" : "earrings") : p.category)).size).toBe(3);
  });

  it("never offers the free gift, a piece already in the bag, a ring, a pre-order, a piece that needs a size, a sold-out piece or one not held in depth", () => {
    const picks = handles(bagSuggestions(["cushion-halo-ring"], catalogue, 20));
    for (const never of ["toggle-link-chain", "cushion-halo-ring", "shallow-stock-necklace", "marquise-drop-choker", "fine-tennis-bracelet", "duo-link-necklace"]) expect(picks).not.toContain(never);
  });

  it("never offers a second piece of a kind the shop does not pair with itself", () => {
    const picks = handles(bagSuggestions(["prism-riviere-bracelet"], catalogue, 20));
    expect(picks).not.toContain("kiss-knot-bangle");
    expect(picks).toEqual(expect.arrayContaining(["woven-gold-hoops", "bold-nocturne-chain", "petal-flower-studs"]));
  });

  it("thins out as the bag fills: a piece must go with every piece in it", () => {
    const full = handles(bagSuggestions(["prism-riviere-bracelet", "bold-nocturne-chain", "petal-flower-studs", "woven-gold-hoops"], catalogue, 20));
    /* A bracelet, a necklace and studs are each in the bag already; a second
       pair of hoops is the one thing the shop stacks. */
    expect(full).toEqual(["baguette-huggies"]);
  });

  it("never pictures one colour and adds another: a colour with no photograph of its own is not offered", () => {
    /* Gold and silver share the one photograph, which is the gold's. */
    const cuff = (goldInStock: boolean) =>
      piece("droplet-open-cuff", "Droplet Open Cuff", "Bracelets", 1399, {
        options: [{ name: "Metal", values: ["Gold", "Silver"] }],
        variants: [
          { id: "g", title: "Gold", availableForSale: goldInStock, price: 1399, options: { Metal: "Gold" }, image: cdn("droplet-open-cuff") },
          { id: "s", title: "Silver", availableForSale: true, price: 1399, options: { Metal: "Silver" }, image: cdn("droplet-open-cuff") },
        ],
      });
    expect(handles(bagSuggestions(["cushion-halo-ring"], [ring, cuff(true)]))).toEqual(["droplet-open-cuff"]);
    expect(handles(bagSuggestions(["cushion-halo-ring"], [ring, cuff(false)]))).toEqual([]);
    /* And not in a colour asked for that has none, either. */
    expect(handles(bagSuggestions(["cushion-halo-ring"], [ring, cuff(true)], 3, { Metal: "Silver" }))).toEqual([]);
  });

  it("is the same whatever order the catalogue arrives in", () => {
    const bag = ["prism-riviere-bracelet", "woven-gold-hoops"];
    expect(handles(bagSuggestions(bag, [...catalogue].reverse()))).toEqual(handles(bagSuggestions(bag, catalogue)));
  });
});
