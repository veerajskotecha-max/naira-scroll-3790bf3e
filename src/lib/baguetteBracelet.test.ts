import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { BAGUETTE_COLOURS } from "@/data/baguetteBracelet";
import { baguetteBraceletSnapshot } from "@/data/baguetteBraceletSnapshot";
import {
  colourFromLink,
  coloursLine,
  coloursOf,
  countWord,
  handleFromLink,
  leanPiece,
  openingColour,
  photosOf,
  priceLine,
  stackNudge,
  stackOpening,
  swatchOf,
  type BaguetteColour,
} from "./baguetteBracelet";

const CDN = "https://cdn.shopify.com/s/files/1/0680/9606/5698/files";

const piece = (handle: string, over: Partial<JewelPiece> = {}): JewelPiece => ({
  handle,
  name: handle,
  category: "Bracelets",
  sku: "",
  number: "",
  price: 1299,
  priceLabel: "₹1,299",
  variantId: `gid://shopify/ProductVariant/${handle}`,
  availableForSale: true,
  image: `${CDN}/${handle}-01.jpg?v=1`,
  blurb: "",
  materials: "",
  ...over,
});

const all = () => coloursOf(BAGUETTE_COLOURS.map((entry) => piece(entry.handle)));
const handleOf = (colour: string) => BAGUETTE_COLOURS.find((entry) => entry.colour === colour)!.handle;
const sellOut = (colours: BaguetteColour[], ...names: string[]) =>
  colours.map((entry) => (names.includes(entry.colour) ? { ...entry, piece: { ...entry.piece, availableForSale: false } } : entry));

describe("coloursOf", () => {
  /* The page is the advert's: its swatches must read in the advert's order,
     whatever order Shopify answers in. */
  it("puts the colours in the advert's order, whatever order the listings come in", () => {
    const shuffled = [...BAGUETTE_COLOURS].reverse().map((entry) => piece(entry.handle));
    expect(coloursOf(shuffled).map((entry) => entry.colour)).toEqual(["Violet", "Silver", "Navy", "Pink", "Clear", "Rouge", "Noir"]);
  });

  /* A colour unlisted in Shopify would otherwise be a swatch for a piece the
     shop cannot sell. */
  it("drops a colour whose listing Shopify no longer returns", () => {
    const pieces = BAGUETTE_COLOURS.filter((entry) => entry.colour !== "Navy").map((entry) => piece(entry.handle));
    const colours = coloursOf([...pieces, null, undefined]);
    expect(colours.map((entry) => entry.colour)).toEqual(["Violet", "Silver", "Pink", "Clear", "Rouge", "Noir"]);
  });

  it("ignores a listing that is not one of the bracelet's colours", () => {
    expect(coloursOf([piece("woven-gold-hoops"), piece(handleOf("Noir"))]).map((entry) => entry.colour)).toEqual(["Noir"]);
  });
});

describe("the colour a link names", () => {
  /* An advert's link may carry ?colour=Navy or ?colour=NAVY. */
  it("finds a colour whatever its case or spacing", () => {
    expect(colourFromLink(all(), "navy")?.colour).toBe("Navy");
    expect(colourFromLink(all(), " NAVY ")?.colour).toBe("Navy");
    expect(handleFromLink("Rouge")).toBe("rouge-baguette-bracelet");
  });

  it("finds nothing for a colour the bracelet does not come in", () => {
    expect(colourFromLink(all(), "emerald")).toBeUndefined();
    expect(colourFromLink(all(), "")).toBeUndefined();
    expect(colourFromLink(all(), null)).toBeUndefined();
    expect(handleFromLink("emerald")).toBeUndefined();
    expect(handleFromLink(undefined)).toBeUndefined();
  });
});

describe("openingColour", () => {
  it("opens on the colour the link names, even when it is sold out", () => {
    expect(openingColour(sellOut(all(), "Navy"), "navy")?.colour).toBe("Navy");
  });

  /* A page that opened on a colour it cannot sell, while six others are in
     stock, would greet an advert's click with "Pre-order". */
  it("else opens on the first colour that can be bought", () => {
    expect(openingColour(all())?.colour).toBe("Violet");
    expect(openingColour(sellOut(all(), "Violet", "Silver"), "emerald")?.colour).toBe("Navy");
  });

  it("else, every colour sold out, on the first", () => {
    const colours = sellOut(all(), ...BAGUETTE_COLOURS.map((entry) => entry.colour));
    expect(openingColour(colours)?.colour).toBe("Violet");
    expect(openingColour([])).toBeUndefined();
  });
});

describe("photosOf", () => {
  const file = (url: string) => url.split("?")[0].split("/").pop()!;

  /* Shopify holds each colour's photographs in its own order (Violet leads
     with the wrist, Navy with the model): unsorted, the first photograph
     changed kind with every colour. */
  it("orders every colour in the snapshot 01, 03, 04, 02, with the size guide last", () => {
    expect(baguetteBraceletSnapshot.length).toBe(BAGUETTE_COLOURS.length);
    for (const listing of baguetteBraceletSnapshot) {
      const files = photosOf(listing).map(file);
      expect(files.map((name) => /-(\d\d)\.jpg$/.exec(name)?.[1] ?? name)).toEqual(["01", "03", "04", "02", `${listing.handle}-size-guide.jpg`]);
    }
  });

  it("puts a photograph added later after the four, in the listing's order, and the size guide still last", () => {
    const listing = piece("navy-baguette-bracelet", {
      gallery: [
        `${CDN}/navy-guide.jpg`,
        `${CDN}/navy-baguette-bracelet-02.jpg`,
        `${CDN}/navy-extra-b.jpg`,
        `${CDN}/navy-baguette-bracelet-04.jpg`,
        `${CDN}/navy-extra-a.jpg`,
        `${CDN}/navy-baguette-bracelet-01.jpg`,
        `${CDN}/navy-baguette-bracelet-03.jpg`,
      ],
      sizeGuide: `${CDN}/navy-guide.jpg`,
    });
    expect(photosOf(listing).map(file)).toEqual([
      "navy-baguette-bracelet-01.jpg",
      "navy-baguette-bracelet-03.jpg",
      "navy-baguette-bracelet-04.jpg",
      "navy-baguette-bracelet-02.jpg",
      "navy-extra-b.jpg",
      "navy-extra-a.jpg",
      "navy-guide.jpg",
    ]);
  });

  it("falls back to the listing's one image", () => {
    expect(photosOf(piece("noir-baguette-bracelet"))).toEqual([`${CDN}/noir-baguette-bracelet-01.jpg?v=1`]);
  });
});

describe("swatchOf", () => {
  /* The swatch is the stones cut from the close photograph: a crop in the
     wrong place, or of the wrong photograph, shows a claw or the plaster. */
  it("crops the close photograph (-04) to the stones' region, at the width asked", () => {
    const url = new URL(swatchOf(piece("navy", { gallery: [`${CDN}/navy-01.jpg?v=1`, `${CDN}/navy-04.jpg?v=2`] }), 160)!);
    expect(url.pathname.endsWith("/navy-04.jpg")).toBe(true);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      v: "2",
      width: "160",
      crop: "region",
      crop_left: "130",
      crop_top: "760",
      crop_width: "210",
      crop_height: "210",
    });
  });

  it("is nothing without a close photograph, so the swatch keeps its tint", () => {
    expect(swatchOf(piece("navy", { gallery: [`${CDN}/navy-01.jpg`, `${CDN}/navy-02.jpg`] }))).toBeUndefined();
    expect(swatchOf(piece("navy"))).toBeUndefined();
    expect(swatchOf(piece("navy", { gallery: ["https://example.com/navy-04.jpg"] }))).toBeUndefined();
  });
});

describe("the counts and the price, in words", () => {
  it("counts colours as the page says them", () => {
    expect(countWord(7)).toBe("Seven");
    expect(countWord(12)).toBe("12");
    expect(coloursLine(7)).toBe("Seven colours");
    expect(coloursLine(1)).toBe("One colour");
  });

  it("says the price once while every colour shares it", () => {
    expect(priceLine(all())).toBe("₹1,299 each");
  });

  /* "₹1,299 each" over colours Shopify prices apart would be a price some
     colours do not have. */
  it("says the lowest, as a start, when Shopify prices them apart", () => {
    const colours = all().map((entry, index) => (index === 2 ? { ...entry, piece: { ...entry.piece, price: 1199 } } : entry));
    expect(priceLine(colours)).toBe("from ₹1,199");
    expect(priceLine([])).toBe("");
  });
});

describe("stackOpening", () => {
  it("ticks the colour being looked at and Clear beside it", () => {
    expect(stackOpening(all(), handleOf("Navy"))).toEqual([handleOf("Navy"), handleOf("Clear")]);
  });

  it("pairs Clear with the first other colour", () => {
    expect(stackOpening(all(), handleOf("Clear"))).toEqual([handleOf("Clear"), handleOf("Violet")]);
  });

  /* A colour opened ticked that is already in the bag would be added a
     second time by one press; a sold-out one could not be added at all. */
  it("never opens a colour ticked that is in the bag or sold out", () => {
    expect(stackOpening(all(), handleOf("Navy"), new Set([handleOf("Navy")]))).toEqual([handleOf("Clear")]);
    expect(stackOpening(all(), handleOf("Navy"), new Set([handleOf("Clear")]))).toEqual([handleOf("Navy"), handleOf("Violet")]);
    expect(stackOpening(sellOut(all(), "Navy", "Clear"), handleOf("Navy"))).toEqual([handleOf("Violet")]);
  });
});

describe("stackNudge", () => {
  it("names how many the next step covers", () => {
    expect(stackNudge(1, 0, 0.1, false)).toBe("Tick one more for 10% off both.");
    expect(stackNudge(2, 0.1, 0.2, false)).toBe("Tick one more for 20% off all three.");
    expect(stackNudge(1, 0.1, 0.2, true)).toBe("Tick one more for 20% off your whole bag.");
  });

  /* From the top step one more piece earns nothing more: a nudge there would
     sell a piece on a promise the offer does not make. */
  it("says nothing when one more reaches no richer step", () => {
    expect(stackNudge(3, 0.2, 0.2, false)).toBe("");
    expect(stackNudge(0, 0, 0, false)).toBe("");
  });
});

describe("leanPiece", () => {
  /* The run-together description is never drawn, and carried in the
     pre-built page's HTML it only made every visit heavier. */
  it("drops the description and keeps everything else", () => {
    const full = piece("noir", { description: "Long text", blurb: "Noir, cut in steps." });
    const lean = leanPiece(full);
    expect("description" in lean).toBe(false);
    const { description: _dropped, ...rest } = full;
    expect(lean).toEqual(rest);
  });
});
