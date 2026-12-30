import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { OFFER_WORDS, offerTickets } from "@/lib/theOffer";

/*
  Where the shop's offers stand on the list pages and on a piece's page,
  the whole page drawn on what was on sale when it was saved. No network:
  Shopify never answers, and the piece's own file is read from this folder.
*/
vi.mock("@/lib/shopify", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify")>()),
  fetchShopifyProducts: vi.fn(() => new Promise(() => undefined)),
}));
const bag = vi.hoisted(() => ({ items: [] as Array<Record<string, unknown>> }));
vi.mock("@/contexts/CartContext", () => ({
  useCart: () => ({ items: bag.items, totalItems: bag.items.length, subtotal: 0, addItem: vi.fn(), buyNow: vi.fn(), setDrawerOpen: vi.fn(), isDrawerOpen: false, isLoading: false }),
}));
vi.mock("@/contexts/WishlistContext", () => ({ useWishlist: () => ({ items: [], toggleItem: vi.fn(), isWishlisted: () => false }) }));
vi.mock("@/lib/pixel", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/pixel")>()), trackPixel: vi.fn() }));

import { index } from "@/components/calm/shop/catalogue";
import CalmPiece from "./CalmPiece";
import CalmShop from "./CalmShop";

/** The words of the offers before this one. */
const ENDED = /Buy 2\W*(extra )?10%|Buy 3\W*(extra )?20%|from ₹4,000|NAIRA10|FRIENDS|off any 3/i;
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const lineOf = (handle: string) => {
  const p = index.pieces.find((x) => x.handle === handle)!;
  return { id: handle, variantId: `gid://shopify/ProductVariant/${p.id}`, name: p.name, price: p.price, priceLabel: "", currencyCode: "INR", image: "x.jpg", quantity: 1, lineId: `line-${handle}` };
};
const open = (path: string) =>
  render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/jewellery" element={<CalmShop />} />
            <Route path="/jewellery/collections/:slug" element={<CalmShop />} />
            <Route path="/jewellery/:handle" element={<CalmPiece />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
const said = (selector: string) => [...document.querySelectorAll(selector)].map((el) => [...el.children].map((line) => line.textContent));

beforeEach(() => {
  bag.items = [];
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  /* jsdom draws no photographs and does not know this one. */
  HTMLImageElement.prototype.decode = async () => {};
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const file = join(process.cwd(), "public", String(url).split("?")[0]);
      return existsSync(file) ? new Response(readFileSync(file)) : new Response("", { status: 404 });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.head.innerHTML = "";
});

/** The line right below the head: one on every page, with the offer first. */
const line = () => [...document.querySelectorAll(".ca-head + .ca-line > p")].map((p) => p.textContent);
const LINE = [`${OFFER_WORDS.name}. 5% off prepaid orders. Free shipping.`];

describe("the offers on the list pages", () => {
  it.each(["/jewellery", "/jewellery/collections/rings"])("of %s: the line below the head, and under the title what it does not say", (path) => {
    open(path);
    expect(line()).toEqual(LINE);
    expect(said(".ca-all__offer")).toEqual([[`COD available · Free chain from ${rupees(CHAIN_GIFT.minimum)}`]]);
    expect(document.querySelector("main")!.textContent).not.toMatch(ENDED);
  });
});

describe("the offers on a piece's page", () => {
  it.each([
    ["with an empty bag", []],
    ["with one piece in it", ["petal-flower-studs"]],
    ["with two", ["petal-flower-studs", "bold-nocturne-chain"]],
  ])("stand once, in figures of this piece, %s", async (_say, handles) => {
    bag.items = handles.map(lineOf);
    open("/jewellery/woven-gold-hoops");
    const { price } = index.pieces.find((p) => p.handle === "woven-gold-hoops")!;
    await waitFor(() => expect(document.querySelectorAll("[data-tickets]")).toHaveLength(1), { timeout: 4000 });
    expect([...document.querySelectorAll(".ca-ticket h3")].map((h) => h.textContent)).toEqual([...offerTickets(price).map((t) => `${t.pieces} pieces for ${rupees(t.pay)}`), "Free Toggle Link Chain"]);
    expect(line()).toEqual(LINE);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Woven Gold Hoops/);
    expect(document.querySelector("main")!.textContent).not.toMatch(ENDED);
  });
});
