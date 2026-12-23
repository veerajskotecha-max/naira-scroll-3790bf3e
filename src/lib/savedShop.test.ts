import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { jewellery, type JewelPiece } from "@/data/jewellery";
import { jewellerySnapshot } from "@/data/jewellerySnapshot";
import { discountPercent } from "@/components/jewellery/JewelPriceTag";
import { cardCover, morePhotos } from "@/lib/cardCover";
import { colourCards, pieceHref } from "@/lib/colourCards";
import { toneKeyOf, toneKeys } from "@/lib/tone";
import { choiceNeeded } from "@/lib/variants";
import { cardPiece, savedShopJson, SAVED_SHOP_ID } from "./savedShop";

/* Everything look/ShowCard draws of a piece, or puts in the bag. */
const drawn = (piece: JewelPiece) => ({
  name: piece.name,
  tag: piece.tag,
  need: choiceNeeded(piece),
  tones: toneKeys(piece),
  colours: colourCards([piece]).map((card) => ({
    colour: card.colour?.value,
    href: pieceHref(card),
    photo: cardCover(card),
    price: card.priceLabel,
    was: card.compareAtLabel,
    off: discountPercent(card),
    variant: card.variantId,
    inStock: card.availableForSale,
    tone: toneKeyOf(card),
  })),
  more: morePhotos(piece, cardCover(piece)),
});

describe("a piece as a saved shop page carries it", () => {
  const all = [...jewellery, ...jewellerySnapshot];

  it("draws the very card the whole piece does, for every piece in the shop", () => {
    expect(all.length).toBeGreaterThan(120);
    for (const piece of all) expect(drawn(cardPiece(piece)), piece.handle).toEqual(drawn(piece));
  });

  it("leaves out what only the piece's own page says", () => {
    const whole = JSON.stringify(all).length;
    const lean = JSON.stringify(all.map(cardPiece)).length;
    expect(lean).toBeLessThan(whole / 3);
    expect(all.map(cardPiece).some((piece) => piece.description || piece.care || piece.details || piece.galleryAlt)).toBe(false);
  });

  it("cannot end the script it is written in", () => {
    const [piece] = all;
    const json = savedShopJson({ page: "/jewellery", total: 1, cards: [{ piece: { ...piece, name: "A </script><b>name" } }] });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).cards[0].piece.name).toBe("A </script><b>name");
  });
});

describe("the page a shopper landed on", () => {
  const [piece] = jewellery;
  const json = savedShopJson({ page: "/jewellery", total: 222, cards: [{ piece }] });
  const landOn = (text: string | null) => {
    document.body.innerHTML = '<div id="root"></div>';
    if (text === null) return;
    const script = document.createElement("script");
    script.type = "application/json";
    script.id = SAVED_SHOP_ID;
    script.textContent = text;
    document.getElementById("root")!.append(script);
  };
  const read = async () => (await import("./savedShop")).readSavedShop;

  beforeEach(() => vi.resetModules());
  afterEach(() => (document.body.innerHTML = ""));

  it("is read once, and still known when the app has drawn over it", async () => {
    landOn(json);
    const readSavedShop = await read();
    expect(readSavedShop("/jewellery")?.total).toBe(222);
    document.body.innerHTML = "";
    expect(readSavedShop("/jewellery/")?.cards[0].piece.handle).toBe(piece.handle);
  });

  it("speaks for its own address only", async () => {
    landOn(json);
    expect((await read())("/jewellery/collections/rings")).toBeNull();
  });

  it("is nothing when the page carries none, or one that cannot be read", async () => {
    for (const text of [null, "", "{", '{"page":"/jewellery","total":3,"cards":[]}', '{"total":3}']) {
      vi.resetModules();
      landOn(text);
      expect((await read())("/jewellery"), String(text)).toBeNull();
    }
  });
});
