import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { JewelPiece } from "@/data/jewellery";
import { jewellery } from "@/data/jewellery";
import { resolveEdit } from "@/data/adsEdit";

/* No network: Shopify never answers, so every test sees the first paint. */
const shopify = vi.hoisted(() => ({
  products: vi.fn(() => new Promise(() => undefined)),
  byHandle: vi.fn(() => new Promise(() => undefined)),
}));
vi.mock("@/lib/shopify", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify")>()),
  fetchShopifyProducts: shopify.products,
  fetchShopifyProductByHandle: shopify.byHandle,
}));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/jewellery/RingAtelierBackdrop", () => ({ default: () => null }));
vi.mock("@/components/jewellery/JewelCard", () => ({
  default: ({ piece }: { piece: JewelPiece }) => (
    <article data-testid="card" data-handle={piece.handle}>
      <h3>{piece.name}</h3>
      {piece.availableForSale === false ? "SOLD OUT" : "ADD TO CART"}
    </article>
  ),
}));

import BoldNocturneSet from "./BoldNocturneSet";

const Address = () => {
  const { search } = useLocation();
  return <output data-testid="address">{search}</output>;
};

const open = (search = "") =>
  render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[`/bold-nocturne-set${search}`]}>
          <Routes>
            <Route path="/bold-nocturne-set" element={<><BoldNocturneSet /><Address /></>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );

const cards = () => screen.getAllByTestId("card").map((card) => card.getAttribute("data-handle"));
const pressed = () => screen.getAllByRole("button", { pressed: true }).map((b) => b.textContent);

beforeEach(() => {
  shopify.products.mockClear();
  shopify.byHandle.mockClear();
});
afterEach(() => {
  cleanup();
  document.head.innerHTML = "";
});

describe("the set view, first paint", () => {
  /* An advert click must see the three pieces at once, before Shopify, and
     the drops exist only in the 500 KB catalogue snapshot this page must not
     load: the page's own small copy draws them. */
  it("draws all three pieces before Shopify answers, without asking for the catalogue", () => {
    open("?utm_source=meta&fbclid=abc");
    expect(cards()).toEqual(["bold-nocturne-drops", "bold-nocturne-bracelet", "bold-nocturne-chain"]);
    expect(screen.getAllByText("ADD TO CART")).toHaveLength(3);
    expect(shopify.products).not.toHaveBeenCalled();
    expect(shopify.byHandle).toHaveBeenCalledWith("bold-nocturne-drops");
    expect(pressed()).toEqual(["THE SET"]);
    // Three cards need no category pills.
    expect(screen.queryByRole("button", { name: "BRACELETS" })).toBeNull();
  });

  /* The pre-built page is thrown away by prerender.ts if it is noindex or has
     no h1; and a canonical carrying the advert's query would split the page. */
  it("is one h1, indexable, with its own canonical", async () => {
    open("?utm_source=meta");
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("The Bold Nocturne Set");
    await waitFor(() =>
      expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow, max-image-preview:large"),
    );
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://nairaflore.com/bold-nocturne-set");
  });

  /* Priced by promo.ts (resolveCartDiscount, discountedSubtotal) from the
     listings' prices, never typed: ₹1,299 + ₹1,599 + ₹1,799 at the extra 20%. */
  it("says the offer as extra and prices the three together", () => {
    open();
    expect(screen.getByText("BUY 2, EXTRA 10% OFF · BUY 3, EXTRA 20% OFF")).toBeTruthy();
    expect(screen.getByText("₹4,697")).toBeTruthy();
    expect(screen.getByText(/₹3,758/)).toBeTruthy();
    expect(screen.getByText(/With the extra 20% off, taken in your bag/)).toBeTruthy();
  });

  /* The first render reads the listings the pre-built page carried. */
  it("carries its pieces for the next first render", () => {
    open();
    const embedded = JSON.parse(document.getElementById("nf-nocturne-set")!.textContent!);
    expect(embedded.pieces.map((p: JewelPiece) => p.handle)).toEqual(["bold-nocturne-drops", "bold-nocturne-bracelet", "bold-nocturne-chain"]);
  });
});

describe("the catalogue views", () => {
  it("shows the curated bestsellers with the pills, in their curated order, sold-out pieces last", () => {
    open("?view=bestsellers");
    expect(pressed()).toContain("OUR BESTSELLERS");
    const edit = resolveEdit(jewellery);
    /* An advert click must not open this view on a piece it cannot buy:
       Rivière of Light, first in the curated list, was sold out on 4 Dec 2026. */
    const expected = [...edit.filter((p) => p.availableForSale !== false), ...edit.filter((p) => p.availableForSale === false)];
    expect(edit.some((p) => p.availableForSale === false)).toBe(true);
    expect(cards()).toEqual(expected.map((p) => p.handle));
    expect(screen.getByRole("button", { name: "ALL" })).toBeTruthy();
    expect(shopify.products).toHaveBeenCalled();
  });

  it("shows the catalogue in all pieces", () => {
    open("?view=all");
    expect(pressed()).toContain("ALL PIECES");
    expect(cards().length).toBe(Math.min(30, jewellery.length));
  });

  /* The switch writes the view to the address, keeps the advert's query and
     never adds a history entry (Back must leave the page, not walk views). */
  it("switches views in the address, keeping utm and fbclid", async () => {
    open("?utm_source=meta&fbclid=abc");
    const views = screen.getByRole("group", { name: "Show" });
    await act(async () => fireEvent.click(within(views).getByRole("button", { name: "OUR BESTSELLERS" })));
    expect(screen.getByTestId("address").textContent).toBe("?utm_source=meta&fbclid=abc&view=bestsellers");
    await act(async () => fireEvent.click(within(views).getByRole("button", { name: "ALL PIECES" })));
    expect(screen.getByTestId("address").textContent).toBe("?utm_source=meta&fbclid=abc&view=all");
    await act(async () => fireEvent.click(within(views).getByRole("button", { name: "THE SET" })));
    expect(screen.getByTestId("address").textContent).toBe("?utm_source=meta&fbclid=abc");
    expect(cards()).toHaveLength(3);
  });
});
