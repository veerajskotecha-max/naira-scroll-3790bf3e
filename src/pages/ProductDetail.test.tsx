import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/*
  Shopify's own addresses, /product/<handle> and /products/<handle>, are only
  passed through. Outfits are not shown one by one (the owner, 29 Dec 2026):
  an old link to one opens the custom outfits page. Each keeps the advert's
  query, which the pixel reads on the page that sells.
*/
const shopify = vi.hoisted(() => ({ answer: (_handle: string): Promise<unknown> => Promise.resolve(null), asked: [] as string[] }));
vi.mock("@/lib/shopify", async (original) => ({
  ...(await original<typeof import("@/lib/shopify")>()),
  fetchShopifyProductByHandle: (handle: string) => {
    shopify.asked.push(handle);
    return shopify.answer(handle);
  },
}));
vi.mock("@/lib/shopperPerformance", () => ({ reportShopperPerformance: vi.fn() }));

import ProductDetail from "./ProductDetail";

const At = () => {
  const { pathname, search } = useLocation();
  return <p data-testid="at">{pathname + search}</p>;
};
const open = (path: string) => {
  /* The page hands on the address bar's own query, as the advert left it. */
  window.history.replaceState(null, "", path);
  return render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retryDelay: 1 } } })}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="*" element={<At />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
};
const at = () => screen.queryByTestId("at")?.textContent;

beforeEach(() => {
  shopify.asked = [];
});
afterEach(cleanup);

describe("Shopify's own product addresses", () => {
  it.each(["/product/royal-enigma", "/products/royal-enigma"])("open the custom outfits for an outfit: %s", async (path) => {
    shopify.answer = async (handle) => ({ handle, vendor: "Naira Flore", productType: "" });
    open(`${path}?utm_source=instagram&fbclid=abc`);
    await waitFor(() => expect(at()).toBe("/customize?utm_source=instagram&fbclid=abc"));
  });

  it("open a piece's own page at once, without asking Shopify, when it is known to be jewellery", () => {
    open("/products/cushion-halo-ring?fbclid=abc");
    expect(at()).toBe("/jewellery/cushion-halo-ring?fbclid=abc");
    expect(shopify.asked).toEqual([]);
  });

  it("open a piece's own page when Shopify says it is jewellery listed since", async () => {
    shopify.answer = async (handle) => ({ handle, vendor: "Naira Petite", productType: "Ring" });
    open("/products/a-ring-listed-today?fbclid=abc");
    await waitFor(() => expect(at()).toBe("/jewellery/a-ring-listed-today?fbclid=abc"));
  });

  it.each([
    ["Shopify no longer has", async () => null],
    ["Shopify gives no answer about", async () => Promise.reject(new Error("offline"))],
  ])("open the shop for what %s", async (_what, answer) => {
    shopify.answer = answer;
    open("/product/gone-since?utm_source=mail");
    await waitFor(() => expect(at()).toBe("/jewellery?utm_source=mail"), { timeout: 4000 });
  });

  it("say so, and stay out of search, while Shopify is asked", async () => {
    shopify.answer = () => new Promise(() => {});
    open("/product/royal-enigma");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("One moment");
    expect(screen.getByRole("status")).toBeTruthy();
    await waitFor(() => expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow"));
  });
});
