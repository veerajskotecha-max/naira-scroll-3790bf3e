import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { SQUARE_GROUPS, SQUARE_HANDLES } from "@/data/squareBracelet";
import { squareBraceletSnapshot } from "@/data/squareBraceletSnapshot";
import { presentJewellery } from "@/lib/jewelleryPresentation";
import { allColours, colourFromLink, groupsOf, handleFromLink, linkNameOf, openingColour, photosOf, stoneOf, tilePhotoOf } from "./squareBracelet";

const pieces = squareBraceletSnapshot.map((piece) => presentJewellery(piece));
const CDN = "https://cdn.shopify.com/s/files/1/0680/9606/5698/files";
const piece = (handle: string, extra: Partial<JewelPiece> = {}) => ({ ...pieces.find((p) => p.handle === handle)!, ...extra }) as JewelPiece;

describe("the square and round bracelets' colours", () => {
  /* The owner's two lists, word for word and in order (16 Dec 2026). */
  it("are the owner's two groups, in the owner's order", () => {
    expect(SQUARE_GROUPS.map((group) => [group.name, group.colours.map((entry) => entry.colour)])).toEqual([
      ["Square", ["Green", "Blue", "Blush", "Violet", "Noir", "Lilac", "Confetti"]],
      ["Round", ["Clear", "Navy", "Violet", "Rouge", "Green", "Pink"]],
    ]);
  });

  it("are thirteen different listings, each a square or round tennis bracelet", () => {
    expect(new Set(SQUARE_HANDLES).size).toBe(13);
    for (const handle of SQUARE_GROUPS[0].colours.map((entry) => entry.handle)) expect(handle).toMatch(/-carre-bracelet$/);
    for (const handle of SQUARE_GROUPS[1].colours.map((entry) => entry.handle)) expect(handle).toMatch(/riviere/);
  });

  it("are drawn in two groups from the listings Shopify returns, leaving out one it does not", () => {
    const groups = groupsOf(pieces.filter((p) => p.handle !== "lilac-carre-bracelet"));
    expect(groups.map((group) => group.title)).toEqual(["Square Bracelet", "Round Bracelet"]);
    expect(groups[0].colours.map((entry) => entry.colour)).toEqual(["Green", "Blue", "Blush", "Violet", "Noir", "Confetti"]);
    expect(groups[1].colours.every((entry) => entry.group === "Round")).toBe(true);
  });

  it("leave out a group with no listing left", () => {
    const round = SQUARE_GROUPS[1].colours.map((entry) => entry.handle) as readonly string[];
    expect(groupsOf(pieces.filter((p) => round.includes(p.handle))).map((group) => group.name)).toEqual(["Round"]);
  });
});

describe("a link to one colour", () => {
  const colours = allColours(groupsOf(pieces));

  /* Green and Violet come in both groups: the address names the group too. */
  it("names the group and the colour", () => {
    expect(colours.map(linkNameOf)).toContain("round-green");
    expect(colourFromLink(colours, "round-green")?.handle).toBe("vert-riviere-bracelet");
    expect(colourFromLink(colours, "Square-Violet")?.handle).toBe("amethyst-carre-bracelet");
    expect(colourFromLink(colours, "round-violet")?.handle).toBe("amethyst-riviere-classique-bracelet");
  });

  it("takes a bare colour as the first group's that has it", () => {
    expect(colourFromLink(colours, "green")?.handle).toBe("emerald-carre-bracelet");
    expect(colourFromLink(colours, "pink")?.handle).toBe("pink-riviere-classique-bracelet");
  });

  it("knows its listing before any listing is read", () => {
    expect(handleFromLink("round-clear")).toBe("riviere-classique-bracelet");
    expect(handleFromLink("confetti")).toBe("confetti-carre-bracelet");
    expect(handleFromLink("square-clear")).toBeUndefined();
    expect(handleFromLink("gold")).toBeUndefined();
  });

  it("opens the page on the colour it names, else the first that can be bought", () => {
    expect(openingColour(colours, "round-navy")?.handle).toBe("navy-riviere-classique-bracelet");
    expect(openingColour(colours, "nothing")?.handle).toBe("emerald-carre-bracelet");
    const greenGone = colours.map((entry) => (entry.handle === "emerald-carre-bracelet" ? { ...entry, piece: { ...entry.piece, availableForSale: false } } : entry));
    expect(openingColour(greenGone, null)?.handle).toBe("sapphire-carre-bracelet");
  });
});

describe("a colour's photographs", () => {
  it("are its listing's own order, with the size guide last", () => {
    const listing = piece("navy-riviere-classique-bracelet", {
      gallery: [`${CDN}/navy-guide-size-guide.jpg?v=1`, `${CDN}/navy-04.jpg?v=1`, `${CDN}/navy-01.jpg?v=1`],
      sizeGuide: `${CDN}/navy-guide-size-guide.jpg?v=1`,
    });
    expect(photosOf(listing)).toEqual([`${CDN}/navy-04.jpg?v=1`, `${CDN}/navy-01.jpg?v=1`, `${CDN}/navy-guide-size-guide.jpg?v=1`]);
  });

  /* "Stack the colours" shows each colour's stones close where the listing has that photograph. */
  it("give a stack tile the stones close, else the first photograph", () => {
    expect(tilePhotoOf({ piece: piece("blush-carre-bracelet") }, 160)).toMatch(/blush-carre-bracelet-04\.jpg\?.*width=160/);
    /* Named by number in some listings, by its words in others. */
    expect(tilePhotoOf({ piece: piece("emerald-carre-bracelet") }, 160)).toContain("4e4babbd-c736-4eea-89b9-73037211732f.jpg");
    expect(tilePhotoOf({ piece: piece("riviere-classique-bracelet") }, 160)).toContain("046759ce-7779-4783-8ba0-aa4f1d0feb2a.jpg");
    const plain = piece("sapphire-carre-bracelet", { gallery: [`${CDN}/a.jpg?v=1`, `${CDN}/b.jpg?v=1`], galleryAlt: {} });
    expect(tilePhotoOf({ piece: plain }, 160)).toContain(`${CDN}/a.jpg`);
  });
});

describe("a colour's swatch", () => {
  /* One of its own stones, cut by the Shopify CDN from its close photograph,
     not a square of flat colour. */
  it("is one of its stones, cut from its close photograph", () => {
    const swatch = new URL(stoneOf(allColours(groupsOf(pieces)).find((entry) => entry.handle === "emerald-carre-bracelet")!, 96)!);
    expect(swatch.pathname).toMatch(/4e4babbd-c736-4eea-89b9-73037211732f\.jpg$/);
    expect(Object.fromEntries(swatch.searchParams)).toMatchObject({
      width: "96",
      crop: "region",
      crop_left: "445",
      crop_top: "305",
      crop_width: "330",
      crop_height: "330",
    });
  });

  it("is a stone of its own colour for every colour of both bracelets", () => {
    for (const entry of allColours(groupsOf(pieces))) {
      const swatch = stoneOf(entry, 96);
      expect(swatch, `${entry.group} ${entry.colour}`).toContain(entry.stone!.photo);
      expect(swatch).toContain("crop=region");
    }
  });

  /* A listing whose close photograph was replaced keeps its flat tint
     rather than showing a square of the wrong photograph. */
  it("is nothing once the listing no longer has that photograph", () => {
    const entry = allColours(groupsOf(pieces)).find((item) => item.handle === "blush-carre-bracelet")!;
    expect(stoneOf({ ...entry, piece: piece("blush-carre-bracelet", { gallery: [`${CDN}/blush-carre-bracelet-01.jpg?v=1`] }) }, 96)).toBeUndefined();
    expect(stoneOf({ ...entry, stone: undefined }, 96)).toBeUndefined();
  });
});
