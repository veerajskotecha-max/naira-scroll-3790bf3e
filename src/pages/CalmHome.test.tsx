import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { index } from "@/components/calm/shop/catalogue";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { OFFER_WORDS } from "@/lib/theOffer";

/* No network: Shopify never answers, so every test sees the first paint. */
vi.mock("@/lib/shopify", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify")>()),
  fetchShopifyProducts: vi.fn(() => new Promise(() => undefined)),
}));
const bag = vi.hoisted(() => ({ addItem: vi.fn(async (_line: Record<string, unknown>, _quantity?: number) => "https://checkout"), open: vi.fn() }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ items: [], totalItems: 0, subtotal: 0, addItem: bag.addItem, setDrawerOpen: bag.open, isDrawerOpen: false, isLoading: false }) }));
vi.mock("@/contexts/WishlistContext", () => ({ useWishlist: () => ({ items: [], toggleItem: vi.fn(), isWishlisted: () => false }) }));
vi.mock("@/components/calm/shop/HomeWear", () => ({ default: () => null }));
vi.mock("@/components/calm/Reels", () => ({ default: () => null }));

import CalmHome from "./CalmHome";

const open = () =>
  render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter>
          <CalmHome />
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

beforeEach(() => vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  bag.addItem.mockClear();
  document.head.innerHTML = "";
});

describe("the home page", () => {
  it("is one h1 with its own canonical", async () => {
    open();
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.querySelectorAll("main")).toHaveLength(1);
    await waitFor(() => expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://nairaflore.com/"));
  });

  /* A figure typed here would go on promising what the shop no longer sells for that. */
  it("begins at the least that any piece in stock costs", () => {
    open();
    const least = Math.min(...index.pieces.filter((p) => !p.out).map((p) => p.price));
    expect(screen.getByRole("region", { name: "Demi-fine jewellery" }).textContent).toContain(`From ${rupees(least)}`);
  });

  it("says the shop's two offers, each once, and no other", () => {
    open();
    const offers = [...document.querySelectorAll("main .ca-offers > li")];
    expect(offers.map((offer) => [...offer.children].map((line) => line.textContent))).toEqual([["On every piece", OFFER_WORDS.name], [`From ${rupees(CHAIN_GIFT.minimum)}`, "Free chain"]]);
    expect(document.querySelector("main")!.textContent).not.toMatch(/Buy 2\W*(extra )?10%|Buy 3\W*(extra )?20%|from ₹4,000|NAIRA10/i);
  });

  it("says what bringing and paying cost where she decides to look around", () => {
    open();
    expect(screen.getByRole("region", { name: "Demi-fine jewellery" }).textContent).toMatch(/Shop all\s*Free delivery · COD available/);
  });

  it("leads to the four kinds of pieces", () => {
    open();
    const kinds = screen.getByRole("region", { name: "Shop by kind" });
    expect(within(kinds).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["earrings", "necklaces", "bracelets", "rings"].map((k) => `/jewellery/collections/${k}`));
  });

  it("puts a bestseller into the bag from where it stands", async () => {
    open();
    const best = screen.getByRole("region", { name: "Bestsellers" });
    expect(within(best).getAllByRole("listitem").length).toBeGreaterThanOrEqual(6);
    const add = within(best).getAllByRole("button", { name: /^add .*woven gold hoops/i })[0];
    await act(async () => fireEvent.click(add));
    /* The bag waits a little for Shopify's own words of the piece (calm/shop/cart). */
    await waitFor(() => expect(bag.addItem).toHaveBeenCalledTimes(1), { timeout: 4000 });
    const hoops = index.pieces.find((p) => p.handle === "woven-gold-hoops")!;
    expect(bag.addItem.mock.calls[0]).toEqual([expect.objectContaining({ id: "woven-gold-hoops", price: hoops.price }), 1]);
  });

  /* The owner, 29 Dec 2026: no single outfits, only the page for custom ones. */
  it("leads to custom outfits and to no single outfit", () => {
    open();
    const to = [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")!);
    expect(to).toContain("/customize");
    expect(to.filter((href) => href.startsWith("/product/"))).toEqual([]);
  });
});
