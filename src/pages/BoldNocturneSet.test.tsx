import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { index } from "@/components/calm/shop/catalogue";
import { offerLine } from "@/lib/boldNocturneSet";
import { OFFER_WORDS } from "@/lib/theOffer";

/* No network: Shopify never answers, so every test sees the first paint. */
vi.mock("@/lib/shopify", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify")>()),
  fetchShopifyProducts: vi.fn(() => new Promise(() => undefined)),
}));
const bag = vi.hoisted(() => ({ addItem: vi.fn(async (_line: Record<string, unknown>) => "https://checkout") }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ items: [], totalItems: 0, subtotal: 0, addItem: bag.addItem, setDrawerOpen: vi.fn(), isDrawerOpen: false, isLoading: false }) }));
vi.mock("@/contexts/WishlistContext", () => ({ useWishlist: () => ({ items: [], toggleItem: vi.fn(), isWishlisted: () => false }) }));
/* She wears them in the try-on, which has its own code and comes by itself. */
const worn = vi.hoisted(() => vi.fn());
vi.mock("@/components/calm/shop/HomeWear", () => ({
  default: (at: { handle: string; whole?: boolean }) => {
    worn(at.handle, at.whole);
    return null;
  },
}));

import BoldNocturneSet from "./BoldNocturneSet";

const Address = () => {
  const { pathname, search } = useLocation();
  return <output data-testid="address">{pathname + search}</output>;
};
const open = (search = "") =>
  render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[`/bold-nocturne-set${search}`]}>
          <Routes>
            <Route path="/bold-nocturne-set" element={<BoldNocturneSet />} />
            <Route path="*" element={null} />
          </Routes>
          <Address />
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
const three = () => screen.getByRole("region", { name: "The three pieces" });
const at = () => screen.getByTestId("address").textContent;

beforeEach(() => vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.head.innerHTML = "";
});

describe("the Bold Nocturne set's page", () => {
  /* An advert click must see the three pieces at once, before Shopify. */
  it("shows all three pieces before Shopify answers, each to be had by itself", () => {
    open("?utm_source=meta&fbclid=abc");
    expect(within(three()).getAllByRole("link").map((a) => a.getAttribute("href")).filter((href, i, all) => all.indexOf(href) === i)).toEqual([
      "/jewellery/bold-nocturne-drops",
      "/jewellery/bold-nocturne-bracelet",
      "/jewellery/bold-nocturne-chain",
    ]);
    expect(within(three()).getAllByRole("button", { name: /to (your )?bag/i })).toHaveLength(3);
    expect(at()).toBe("/bold-nocturne-set?utm_source=meta&fbclid=abc");
  });

  it("has her wear all three", async () => {
    open();
    await waitFor(() => expect(worn).toHaveBeenCalledWith("bold-nocturne-chain", true));
  });

  /* The pre-built page is thrown away by prerender.ts if it is noindex or has
     no h1; and a canonical carrying the advert's query would split the page. */
  it("is one h1, indexable, with its own canonical", async () => {
    open("?utm_source=meta");
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("The Bold Nocturne Set");
    await waitFor(() => expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow, max-image-preview:large"));
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://nairaflore.com/bold-nocturne-set");
  });

  /* Priced by promo.ts (resolveCartDiscount, discountedSubtotal) from the
     listings' prices, never typed. One of the three is free, the one that costs
     least: 2,299 + 2,899 + 3,199 = 8,397, less the 2,299 of the drops, 6,098. */
  it("says the shop's one offer and prices the three together with it", () => {
    open();
    const prices = ["bold-nocturne-drops", "bold-nocturne-bracelet", "bold-nocturne-chain"].map((handle) => index.pieces.find((p) => p.handle === handle)!.price);
    const full = prices.reduce((sum, price) => sum + price, 0);
    const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
    const said = three().querySelector(".ca-set__sum")?.textContent ?? "";
    expect(said).toBe(`All three ${inr(full)} ${inr(full - Math.min(...prices))}${offerLine()}`);
    expect(said).toContain(OFFER_WORDS.name);
    expect(document.querySelector("main")?.textContent).not.toMatch(/Buy 2\W*(extra )?10%|Buy 3|50% off|\bhalf\b|free chain(?! from ₹5,000)|₹4,000/i);
  });
});

/* The former page had two more views. An advert's link to one of them must
   still arrive, with what Meta and the shop's reports tie the visit to. */
describe("links to its former views", () => {
  it.each([
    ["bestsellers", "/the-golden-hour"],
    ["all", "/jewellery"],
  ])("leads ?view=%s to %s with the advert's query", (view, to) => {
    open(`?utm_source=meta&fbclid=abc&view=${view}&category=Rings`);
    expect(at()).toBe(`${to}?utm_source=meta&fbclid=abc`);
  });
});
