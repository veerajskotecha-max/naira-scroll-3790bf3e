import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { baguetteBraceletSnapshot } from "@/data/baguetteBraceletSnapshot";
import { OFFER_WORDS } from "@/lib/theOffer";
import { cartLineFor } from "@/lib/variants";

/*
  The Baguette Bracelet landing page, rendered whole against the bundled
  snapshot of its seven listings. Nothing here reaches Shopify, Meta or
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
vi.mock("@/hooks/useBaguetteColours", async () => {
  const { coloursOf } = await import("@/lib/baguetteBracelet");
  const { presentJewellery } = await import("@/lib/jewelleryPresentation");
  return { BAGUETTE_EMBED_ID: "nf-baguette", useBaguetteColours: () => ({ colours: coloursOf(mocks.pieces.map((piece) => presentJewellery(piece))), isLive: false }) };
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

import BaguetteBracelet from "./BaguetteBracelet";

class NoObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

const handleOf = (colour: string) =>
  ({ Violet: "amethyst-baguette-bracelet", Silver: "crystal-baguette-bracelet-silver", Navy: "navy-baguette-bracelet", Pink: "pink-baguette-bracelet", Clear: "crystal-baguette-bracelet", Rouge: "rouge-baguette-bracelet", Noir: "noir-baguette-bracelet" })[colour]!;
const listing = (colour: string) => baguetteBraceletSnapshot.find((piece) => piece.handle === handleOf(colour))!;

const openPage = (path = "/baguette-bracelet") => {
  window.history.replaceState(null, "", path);
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/baguette-bracelet" element={<BaguetteBracelet />} />
          <Route path="/jewellery" element={<p>the shop</p>} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
};
const page = () => document.querySelector("[data-baguette-page]") as HTMLElement;
const lede = () => document.querySelector("[data-lede]")?.textContent ?? "";
const leadPhoto = () => (document.querySelector(".bq-frame img") as HTMLImageElement).getAttribute("src") ?? "";
const actions = () => [...document.querySelectorAll("#baguette-actions button")].map((b) => b.textContent?.trim());
const swatch = (colour: string) => screen.getByRole("radio", { name: new RegExp(`^${colour}`) });
const viewContents = () => mocks.track.mock.calls.filter(([event]) => event === "ViewContent");

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", NoObserver);
  vi.stubGlobal("ResizeObserver", NoObserver);
  vi.stubGlobal("open", mocks.open);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  mocks.pieces = [...baguetteBraceletSnapshot];
  mocks.items = [];
  [mocks.addItem, mocks.buyNow, mocks.setDrawerOpen, mocks.track, mocks.open].forEach((m) => m.mockClear());
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the Baguette Bracelet page: the colours", () => {
  it("opens on the advert's first colour, with the count and the shared price", () => {
    openPage();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Baguette Bracelet");
    expect(page().dataset.colour).toBe("violet");
    expect(swatch("Violet").getAttribute("aria-checked")).toBe("true");
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("aria-label"))).toEqual(["Violet", "Silver", "Navy", "Pink", "Clear", "Rouge", "Noir"]);
    expect(lede()).toMatch(/^Violet, cut in steps\. .*Seven colours, ₹2,299 each\.$/);
    expect(document.querySelector("#baguette-price")?.textContent).toContain("₹2,299");
  });

  /* Picking a colour changes which listing the whole page sells. A lede or a
     button left on the colour opened would put Violet in the bag of a shopper
     who chose Navy. */
  it("on picking Navy, changes the lede, the lead photograph and what Add to bag adds, and sends no second ViewContent", async () => {
    openPage();
    expect(viewContents()).toHaveLength(1);
    expect(viewContents()[0][1]).toMatchObject({ content_name: listing("Violet").name });
    const violetLede = lede();
    expect(leadPhoto()).toContain("amethyst-baguette-bracelet-01.jpg");

    fireEvent.click(swatch("Navy"));
    expect(page().dataset.colour).toBe("navy");
    expect(lede()).not.toBe(violetLede);
    expect(lede()).toMatch(/^Ink blue, cut in steps\./);
    expect(leadPhoto()).toContain("navy-baguette-bracelet-01.jpg");
    expect(window.location.search).toBe("?colour=navy");

    await act(async () => void fireEvent.click(screen.getByRole("button", { name: /^Add to bag/ })));
    expect(mocks.addItem).toHaveBeenCalledTimes(1);
    expect(mocks.addItem.mock.calls[0][0]).toMatchObject({ id: handleOf("Navy"), variantId: listing("Navy").variantId, price: 2299 });
    expect(viewContents()).toHaveLength(1);
  });

  it("opens on Navy from ?colour=navy", () => {
    openPage("/baguette-bracelet?colour=navy");
    expect(page().dataset.colour).toBe("navy");
    expect(swatch("Navy").getAttribute("aria-checked")).toBe("true");
    expect(viewContents()[0][1]).toMatchObject({ content_name: listing("Navy").name });
  });

  it("opens on the first colour from a colour the bracelet does not come in", () => {
    openPage("/baguette-bracelet?colour=emerald");
    expect(page().dataset.colour).toBe("violet");
  });

  /* A listing Shopify stops returning is not offered, and the count says so. */
  it("drops a colour Shopify no longer lists, and counts the rest", () => {
    mocks.pieces = baguetteBraceletSnapshot.filter((piece) => piece.handle !== handleOf("Pink"));
    openPage();
    expect(screen.getAllByRole("radio")).toHaveLength(6);
    expect(lede()).toMatch(/Six colours, ₹2,299 each\.$/);
  });
});

describe("the Baguette Bracelet page: selling", () => {
  /* A sold-out colour must never reach the bag or a checkout: it is
     reserved on WhatsApp, as on the product page, with no offer to earn. */
  it("offers a sold-out colour only as a WhatsApp pre-order, with no offer panel", async () => {
    mocks.pieces = baguetteBraceletSnapshot.map((piece) => (piece.handle === handleOf("Rouge") ? { ...piece, availableForSale: false } : piece));
    openPage();
    expect(document.querySelector("[data-offer-ladder]")).not.toBeNull();
    fireEvent.click(swatch("Rouge"));
    expect(swatch("Rouge").getAttribute("aria-label")).toBe("Rouge, sold out");
    expect(actions()).toEqual(["Pre-order on WhatsApp"]);
    expect(document.querySelector("[data-offer-ladder]")).toBeNull();
    expect(document.querySelector("[data-ship]")?.textContent).toMatch(/^Rouge is sold out for now\./);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Pre-order on WhatsApp" })));
    expect(mocks.open).toHaveBeenCalledTimes(1);
    expect(String(mocks.open.mock.calls[0][0])).toMatch(/^https:\/\/wa\.me\//);
    expect(mocks.addItem).not.toHaveBeenCalled();
    expect(mocks.buyNow).not.toHaveBeenCalled();
  });

  /* The product page's rule: a piece already in the bag is not sold twice.
     Its button opens the bag instead of raising the line to two. */
  it("turns Add to bag into View bag for a colour already in the bag, and adds nothing", async () => {
    mocks.items = [{ ...cartLineFor(listing("Violet")), quantity: 1, lineId: "line-1" }];
    openPage();
    expect(actions()).toEqual(["Buy now", "View bag"]);
    await act(async () => void fireEvent.click(document.querySelector("#baguette-actions [data-in-bag]") as HTMLButtonElement));
    expect(mocks.setDrawerOpen).toHaveBeenCalledWith(true);
    expect(mocks.addItem).not.toHaveBeenCalled();
    expect(document.querySelector('[data-stack-colour="violet"]')?.textContent).toContain("In your bag");
  });

  /* Every colour is ₹2,299, and one of every two pieces is free: beside one
     bracelet or three the next adds nothing, beside two it is one to pay for. */
  it("says beside the buttons what Violet does to a bag of none, one, two or three", () => {
    const note = (...colours: string[]) => {
      cleanup();
      mocks.items = colours.map((colour) => ({ ...cartLineFor(listing(colour)), quantity: 1, lineId: colour }));
      openPage();
      return document.querySelector("[data-offer-note]")?.textContent;
    };
    expect(note()).toBe("");
    expect(note("Navy")).toBe("Free with what is in your bag.");
    expect(note("Navy", "Pink")).toBe(`1 piece free in your bag. ${OFFER_WORDS.even}.`);
    expect(note("Navy", "Pink", "Noir")).toBe("Free with what is in your bag.");
    /* Violet itself in the bag is not sold again: what one more piece does. */
    expect(note("Violet")).toBe(`This piece is in your bag. ${OFFER_WORDS.odd}.`);
    expect(note("Violet", "Navy")).toBe(`This piece is in your bag. ${OFFER_WORDS.even}.`);
  });

  it("hands Buy now the chosen colour's line, once", async () => {
    openPage("/baguette-bracelet?colour=noir");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Buy now" })));
    expect(mocks.buyNow).toHaveBeenCalledTimes(1);
    expect(mocks.buyNow.mock.calls[0][0]).toMatchObject({ id: handleOf("Noir"), variantId: listing("Noir").variantId });
    expect(mocks.addItem).not.toHaveBeenCalled();
  });
});
