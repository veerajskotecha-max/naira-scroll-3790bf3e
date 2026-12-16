import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { squareBraceletSnapshot } from "@/data/squareBraceletSnapshot";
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
vi.mock("@/components/jewellery/PressMarquee", () => ({ default: () => null }));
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
    expect(lede()).toMatch(/Seven colours, ₹1,099 each\.$/);
    expect(price()).toContain("₹1,099");
  });

  /* The owner's line for the adverts, with the condition Fastrr puts on it. */
  it("says what paying online saves, under the price, with its condition", () => {
    openPage();
    const line = document.querySelector("[data-prepaid]")?.textContent ?? "";
    expect(line).toContain("Pay online at checkout: extra 5% off");
    expect(line).toContain("Not added to a Buy 2 or Buy 3 offer or another code.");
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
    expect(lede()).toMatch(/Six colours, from ₹999\.$/);
    expect(price()).toContain("₹999");
    expect(window.location.search).toBe("?colour=round-clear");
    expect(stackTiles()).toEqual(["clear", "navy", "violet", "rouge", "green", "pink"]);

    await act(async () => void fireEvent.click(screen.getByRole("button", { name: /^Add to bag/ })));
    expect(mocks.addItem).toHaveBeenCalledTimes(1);
    expect(mocks.addItem.mock.calls[0][0]).toMatchObject({ id: "riviere-classique-bracelet", variantId: listing("riviere-classique-bracelet").variantId, price: 999 });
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
    expect(lede()).toMatch(/Six colours, ₹1,099 each\.$/);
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
