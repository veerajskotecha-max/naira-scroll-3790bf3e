import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { squareBraceletSnapshot } from "@/data/squareBraceletSnapshot";
import { OFFER_WORDS, offerNext } from "@/lib/theOffer";
import { cartLineFor } from "@/lib/variants";

/*
  The square and round bracelets' landing page, rendered whole against the
  bundled snapshot of its thirteen listings. Nothing here reaches Shopify, Meta or
  WhatsApp: the colours' hook, the bag and the pixel are stand-ins.
*/
const mocks = vi.hoisted(() => ({
  pieces: [] as JewelPiece[],
  items: [] as Array<Record<string, unknown>>,
  addItem: vi.fn(async (_line: Record<string, unknown>) => "https://checkout"),
  buyNow: vi.fn(async (_line: Record<string, unknown>) => {}),
  setDrawerOpen: vi.fn(),
  track: vi.fn(),
  open: vi.fn(),
}));
vi.mock("@/hooks/useSquareColours", async () => {
  const { groupsOf } = await import("@/lib/squareBracelet");
  const { presentJewellery } = await import("@/lib/jewelleryPresentation");
  return { SQUARE_EMBED_ID: "nf-square", useSquareColours: () => ({ groups: groupsOf(mocks.pieces.map((piece) => presentJewellery(piece))), isLive: false }) };
});
vi.mock("@/contexts/CartContext", () => ({
  useCart: () => {
    const items = mocks.items as Array<{ price: number; quantity: number }>;
    return {
      items,
      totalItems: items.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: items.reduce((sum, line) => sum + line.price * line.quantity, 0),
      addItem: mocks.addItem,
      buyNow: mocks.buyNow,
      setDrawerOpen: mocks.setDrawerOpen,
      isLoading: false,
    };
  },
}));
vi.mock("@/lib/pixel", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/pixel")>()), trackPixel: mocks.track }));
vi.mock("@/lib/shopify", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify")>()),
  fetchShopifyProducts: () => new Promise(() => {}),
  fetchShopifyProductByHandle: () => new Promise(() => {}),
}));
vi.mock("@/lib/shopperPerformance", () => ({ reportShopperPerformance: vi.fn() }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/product/PincodeChecker", () => ({ default: () => null }));
vi.mock("@/components/pdp/PdpReviews", () => ({ default: () => null }));

import SquareBracelet from "./SquareBracelet";

class NoObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

const listing = (handle: string) => squareBraceletSnapshot.find((piece) => piece.handle === handle)!;

const openPage = (path = "/square-bracelet") => {
  window.history.replaceState(null, "", path);
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/square-bracelet" element={<SquareBracelet />} />
          <Route path="/jewellery" element={<p>the shop</p>} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
};
const page = () => document.querySelector("[data-square-page]") as HTMLElement;
const heading = () => screen.getByRole("heading", { level: 1 }).textContent;
const lede = () => document.querySelector("[data-lede]")?.textContent ?? "";
const price = () => document.querySelector("#square-price")?.textContent ?? "";
const swatch = (name: string) => screen.getByRole("radio", { name: new RegExp(`^${name}`) });
const stackTiles = () => [...document.querySelectorAll("[data-stack-colour]")].map((tile) => tile.getAttribute("data-stack-colour"));
const viewContents = () => mocks.track.mock.calls.filter(([event]) => event === "ViewContent");

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", NoObserver);
  vi.stubGlobal("ResizeObserver", NoObserver);
  vi.stubGlobal("open", mocks.open);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  mocks.pieces = [...squareBraceletSnapshot];
  mocks.items = [];
  [mocks.addItem, mocks.buyNow, mocks.setDrawerOpen, mocks.track, mocks.open].forEach((m) => m.mockClear());
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the square and round bracelets' page: the colours", () => {
  it("opens on the square bracelet's first colour, its group's count and price, and both rows of colours", () => {
    openPage();
    expect(heading()).toBe("Square Bracelet");
    expect(page().dataset.group).toBe("square");
    expect(page().dataset.colour).toBe("green");
    expect(swatch("Green, square").getAttribute("aria-checked")).toBe("true");
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("aria-label"))).toEqual([
      "Green, square", "Blue, square", "Blush, square", "Violet, square", "Noir, square", "Lilac, square", "Confetti, square",
      "Clear, round", "Navy, round", "Violet, round", "Rouge, round", "Green, round", "Pink, round",
    ]);
    expect([...document.querySelectorAll("[data-group] .sq-group__name")].map((name) => name.textContent)).toEqual(["Square", "Round"]);
    expect(lede()).toMatch(/Seven colours, ₹1,999 each\.$/);
    expect(price()).toContain("₹1,999");
  });

  /* The owner's line for the adverts, with the condition Fastrr puts on it. */
  it("says what paying online saves, under the price, with its condition", () => {
    openPage();
    const line = document.querySelector("[data-prepaid]")?.textContent ?? "";
    expect(line).toContain("Pay online at checkout: extra 5% off");
    expect(line).toContain(`Also on top of ${OFFER_WORDS.name}.`);
  });

  /* Once on the page, as the product page's tickets, in this colour's figures. */
  it("puts the shop's offers under the buttons as tickets, priced from the colour chosen", async () => {
    openPage();
    const said = () => [...document.querySelectorAll("[data-offer-ladder] .ca-ticket h3")].map((h) => h.textContent);
    expect(said()).toEqual(["2 pieces for ₹1,999", "4 pieces for ₹3,998", "Free Toggle Link Chain"]);
    await act(async () => void fireEvent.click(swatch("Clear, round")));
    expect(said()).toEqual(["2 pieces for ₹1,799", "4 pieces for ₹3,598", "Free Toggle Link Chain"]);
    expect(page().textContent).not.toMatch(/Buy 2\W*(extra )?10%|Buy 3\W*(extra )?20%|from ₹4,000|buy more, save more/i);
  });

  /* Picking a round colour changes the heading, the count and price, the
     stack and what Add to bag adds: Clear in a square heading would sell
     the wrong bracelet. */
  it("on picking Clear in the round row, becomes the Round Bracelet and sells Clear", async () => {
    openPage();
    expect(viewContents()).toHaveLength(1);
    expect(stackTiles()).toEqual(["green", "blue", "blush", "violet", "noir", "lilac", "confetti"]);

    fireEvent.click(swatch("Clear, round"));
    expect(heading()).toBe("Round Bracelet");
    expect(page().dataset.group).toBe("round");
    expect(lede()).toMatch(/Six colours, from ₹1,799\.$/);
    expect(price()).toContain("₹1,799");
    expect(window.location.search).toBe("?colour=round-clear");
    expect(stackTiles()).toEqual(["clear", "navy", "violet", "rouge", "green", "pink"]);

    await act(async () => void fireEvent.click(screen.getByRole("button", { name: /^Add to bag/ })));
    expect(mocks.addItem).toHaveBeenCalledTimes(1);
    expect(mocks.addItem.mock.calls[0][0]).toMatchObject({ id: "riviere-classique-bracelet", variantId: listing("riviere-classique-bracelet").variantId, price: 1799 });
    expect(viewContents()).toHaveLength(1);
  });

  it("shows each colour as one of its own stones, photographed", () => {
    openPage();
    for (const radio of screen.getAllByRole("radio")) {
      const stone = radio.querySelector("img");
      expect(stone?.getAttribute("src"), radio.getAttribute("aria-label") ?? "").toMatch(/cdn\.shopify\.com.*crop=region/);
      expect(stone?.getAttribute("alt")).toBe("");
    }
  });

  it("tells the two greens apart", () => {
    openPage("/square-bracelet?colour=round-green");
    expect(heading()).toBe("Round Bracelet");
    expect(swatch("Green, round").getAttribute("aria-checked")).toBe("true");
    expect(swatch("Green, square").getAttribute("aria-checked")).toBe("false");
    expect(viewContents()[0][1]).toMatchObject({ content_name: listing("vert-riviere-bracelet").name });
  });

  it("opens on the first colour from a colour neither bracelet comes in", () => {
    openPage("/square-bracelet?colour=gold");
    expect(page().dataset.colour).toBe("green");
    expect(heading()).toBe("Square Bracelet");
  });

  it("drops a colour Shopify no longer lists, and counts the rest of its group", () => {
    mocks.pieces = squareBraceletSnapshot.filter((piece) => piece.handle !== "lilac-carre-bracelet");
    openPage();
    expect(screen.getAllByRole("radio")).toHaveLength(12);
    expect(lede()).toMatch(/Six colours, ₹1,999 each\.$/);
  });

  it("links every colour's own page, by group", () => {
    openPage();
    const links = [...document.querySelectorAll('nav[aria-label="Each colour\'s own page"] a')].map((a) => a.getAttribute("href"));
    expect(links).toHaveLength(13);
    expect(links).toContain("/jewellery/vert-riviere-bracelet");
    expect(links[0]).toBe("/jewellery/emerald-carre-bracelet");
  });
});

describe("the square and round bracelets' page: selling", () => {
  it("offers a sold-out colour only as a WhatsApp pre-order", async () => {
    mocks.pieces = squareBraceletSnapshot.map((piece) => (piece.handle === "noir-carre-bracelet" ? { ...piece, availableForSale: false } : piece));
    openPage();
    fireEvent.click(swatch("Noir, square"));
    expect(swatch("Noir, square").getAttribute("aria-label")).toBe("Noir, square, sold out");
    expect([...document.querySelectorAll("#square-actions button")].map((b) => b.textContent?.trim())).toEqual(["Pre-order on WhatsApp"]);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Pre-order on WhatsApp" })));
    expect(mocks.open).toHaveBeenCalledTimes(1);
    expect(mocks.addItem).not.toHaveBeenCalled();
    expect(mocks.buyNow).not.toHaveBeenCalled();
  });

  /* One of every two pieces is free, always the ones that cost least. Clear in
     the round row is ₹1,799, every other colour ₹1,999. */
  it("says beside the buttons what Green does to a bag of none, one, two or three", () => {
    const note = (...handles: string[]) => {
      cleanup();
      mocks.items = handles.map((handle) => ({ ...cartLineFor(listing(handle)), quantity: 1, lineId: handle }));
      openPage();
      return document.querySelector("[data-offer-note]")?.textContent;
    };
    expect(note()).toBe("");
    expect(note("sapphire-carre-bracelet")).toBe("Free with what is in your bag.");
    /* With Clear, Green is the dearer one: 1,999 to pay in place of 1,799. */
    expect(note("riviere-classique-bracelet")).toBe("Your total goes up by ₹200, not ₹1,999: the lower-priced piece is free.");
    expect(note("sapphire-carre-bracelet", "blush-carre-bracelet")).toBe(`1 piece free in your bag. ${OFFER_WORDS.even}.`);
    expect(note("sapphire-carre-bracelet", "blush-carre-bracelet", "riviere-classique-bracelet")).toBe("Free with what is in your bag.");
  });

  const stackSum = () => [...document.querySelectorAll(".rn-bundle__sum > *")].map((line) => line.textContent);
  const tick = (colour: string) => fireEvent.click(document.querySelector(`[data-stack-colour="${colour}"] input`) as HTMLInputElement);

  it("stacks the round row at its two prices, the lower one free", () => {
    openPage("/square-bracelet?colour=round-clear");
    /* Clear and Navy, 1,799 + 1,999 = 3,798: the 1,799 is free. */
    expect(stackSum()).toEqual(["2 pieces together: ₹1,999was ₹3,798", "You save ₹1,799"]);
    tick("navy");
    /* Clear alone. Any other colour costs more, so it is paid and Clear is free. */
    expect(stackSum()).toEqual(["1 piece: ₹1,799", "Tick one more: the lower-priced one is free."]);
  });

  /* Two pieces of ₹1,799 in the bag and Navy ticked: 1,999 + 1,799 to pay.
     Clear would be free with them. Violet would not: 1,999 + 1,999, ₹200 more. */
  it("calls one more colour free only where every colour left to tick is", () => {
    mocks.items = [{ ...cartLineFor(listing("riviere-classique-bracelet")), id: "toggle-link-chain", variantId: "gid://shopify/ProductVariant/1", quantity: 2, lineId: "line-1" }];
    openPage("/square-bracelet?colour=round-navy");
    tick("clear");
    expect(stackSum()).toEqual(["Adds₹1,999to your total", "Tick one more: the lower-priced one is free."]);
    tick("violet");
    expect(stackSum()).toEqual(["Adds₹2,199to your total", "You save ₹1,799"]);
  });

  it("hands Buy now the chosen colour's line, once", async () => {
    openPage("/square-bracelet?colour=round-pink");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Buy now" })));
    expect(mocks.buyNow).toHaveBeenCalledTimes(1);
    expect(mocks.buyNow.mock.calls[0][0]).toMatchObject({ id: "pink-riviere-classique-bracelet", variantId: listing("pink-riviere-classique-bracelet").variantId });
    expect(mocks.addItem).not.toHaveBeenCalled();
  });

  it("turns Add to bag into View bag for a colour already in the bag", async () => {
    mocks.items = [{ ...cartLineFor(listing("emerald-carre-bracelet")), quantity: 1, lineId: "line-1" }];
    openPage();
    expect([...document.querySelectorAll("#square-actions button")].map((b) => b.textContent?.trim())).toEqual(["Buy now", "View bag"]);
    expect(document.querySelector('[data-stack-colour="green"]')?.textContent).toContain("In your bag");
  });
});
