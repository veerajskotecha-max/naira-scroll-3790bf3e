import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";

/*
  The free Toggle Link Chain in the bag (11 Dec 2026): once the pieces come
  to ₹4,000 or more after the offer, the bag shows the chain as a free line
  (the checkout hand-off adds it to the order, fastrr.ts), and stops offering
  the same chain for ₹999. The cart is a stand-in; nothing reaches Shopify.
*/
type Line = { id: string; variantId: string; name: string; price: number; priceLabel: string; currencyCode: string; image: string; quantity: number; lineId: string | null };
const line = (id: string, name: string, price: number): Line => ({
  id, variantId: `gid://shopify/ProductVariant/${id}`, name, price, priceLabel: `₹${price.toLocaleString("en-IN")}`, currencyCode: "INR", image: `${id}.jpg`, quantity: 1, lineId: `line-${id}`,
});
const gold = "18k gold plated · surgical stainless steel";
const silver = "Rhodium coated · surgical stainless steel";
const piece = (handle: string, name: string, category: JewelPiece["category"], price: number, materials: string): JewelPiece => ({
  handle, name, category, sku: "", number: "1", price, priceLabel: `₹${price.toLocaleString("en-IN")}`, variantId: `gid://shopify/ProductVariant/${handle}`,
  availableForSale: true, image: `https://cdn.shopify.com/${handle}.jpg`, blurb: "", materials,
});
const catalogue = [
  piece("prism-riviere-bracelet", "Prism Rivière Bracelet", "Bracelets", 2399, silver),
  piece("woven-gold-hoops", "Woven Gold Hoops", "Earrings", 1049, gold),
  piece("toggle-link-chain", "Toggle Link Chain", "Necklaces", 999, gold),
];
const hoops = line("woven-gold-hoops", "Woven Gold Hoops", 1049);
const bracelet = line("prism-riviere-bracelet", "Prism Rivière Bracelet", 2399);

const cart = vi.hoisted(() => ({
  state: {} as Record<string, unknown>,
  calls: { addItem: vi.fn(async () => "line"), updateQuantity: vi.fn(), removeItem: vi.fn(), setDrawerOpen: vi.fn(), checkout: vi.fn(), syncCart: vi.fn() },
}));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ ...cart.calls, ...cart.state }) }));
vi.mock("@/lib/pixel", () => ({ trackPixel: vi.fn(), shopifyNumericId: (id?: string) => id?.split("/").pop(), productParams: (p: unknown) => p }));
const clarity = vi.hoisted(() => ({ event: vi.fn() }));
vi.mock("@/lib/clarity", () => ({ clarityEvent: clarity.event, setClarityTag: vi.fn() }));
const live = vi.hoisted(() => ({ value: { jewellery: [] as unknown[], isLoading: false } }));
vi.mock("@/hooks/useLiveJewellery", () => ({ useLiveJewellery: () => live.value }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
/* The shop is in the Showpiece look (lib/look.ts). A test that describes the
   bag as it was before 23 Dec 2026, kept behind ?look=now, asks for it. */
const look = vi.hoisted(() => ({ value: "c" as "c" | "now" }));
vi.mock("@/lib/look", async (original) => ({ ...(await original<typeof import("@/lib/look")>()), useLook: () => look.value }));

import CartDrawerNext from "../CartDrawerNext";

const open = (items: Line[], more: Record<string, unknown> = {}) => {
  cart.state = {
    items,
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    isDrawerOpen: true, checkoutUrl: "https://c/1", isLoading: false, isSyncing: false, pending: null, addError: null,
    ...more,
  };
  return render(
    <MemoryRouter>
      <CartDrawerNext />
    </MemoryRouter>,
  );
};
const text = (selector: string) => document.querySelector(selector)?.textContent ?? null;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  look.value = "c";
  live.value = { jewellery: catalogue, isLoading: false };
});
afterEach(cleanup);


const ring = line("verdant-eternity-band", "Verdant Eternity Band", 1951);

/* 2,399 + 2,049 = 4,448 at 10% is 4,003.20 → ₹4,003. */
const earning = [bracelet, { ...hoops, price: 2049, priceLabel: "₹2,049" }];
/* 2,399 + 1,951 = 4,350 at 10% is 3,915: under, though the pieces add to more. */
const short = [bracelet, ring];

/* How the chain looks before and after it is earned is bagShowpiece.test.tsx's. */
describe("the free chain in the bag", () => {
  it("shows the chain as a free line once the pieces come to ₹4,000 after the offer", () => {
    open(earning);
    const gift = document.querySelector("[data-bag-list] [data-gift-line]") as HTMLElement;
    expect(gift).not.toBeNull();
    expect(gift.textContent).toMatch(/Toggle Link Chain/);
    expect(gift.textContent).toMatch(/Added to your order at checkout/);
    expect(gift.querySelector("del")?.textContent).toMatch(/₹999/);
    expect(gift.textContent).toMatch(/Free$/);
  });

  it("says the chain is in the order only from ₹4,000 after the offer", () => {
    open(short);
    expect(document.querySelector("[data-gift-line]")).toBeNull();
    expect(document.querySelector("[data-bag-list]")?.textContent).not.toMatch(/Added to your order/);
    expect(document.querySelector("[data-gift-card]")?.textContent).toMatch(/Free when your bag reaches ₹4,000 after discounts/);
  });

  it("never offers for ₹999 the chain it gives free", () => {
    for (const items of [earning, short, [hoops]]) {
      open(items);
      expect(document.querySelector('[data-goes="toggle-link-chain"], [data-bag-addon="toggle-link-chain"]')).toBeNull();
      cleanup();
    }
  });
});

describe("the free chain in the former bag (?look=now)", () => {
  beforeEach(() => {
    look.value = "now";
  });

  it("shows the chain as a free line once the pieces come to ₹4,000 after the offer", () => {
    open(earning);
    const gift = document.querySelector("[data-bag-list] [data-gift-line]") as HTMLElement;
    expect(gift).not.toBeNull();
    expect(gift.textContent).toMatch(/Toggle Link Chain/);
    expect(gift.textContent).toMatch(/Free gift, added to your order at checkout/);
    expect(gift.querySelector("del")?.textContent).toMatch(/₹999/);
    expect(gift.textContent).toMatch(/Free$/);
  });

  it("shows no gift line below ₹4,000 after the offer", () => {
    open(short);
    expect(document.querySelector("[data-gift-line]")).toBeNull();
  });

  it("does not offer the chain for ₹999 to a bag that gets it free", () => {
    open(earning);
    expect(document.querySelector("[data-bag-addon]")?.getAttribute("data-bag-addon")).not.toBe("toggle-link-chain");
  });

  it("still offers the chain to a bag that has not earned it", () => {
    open([hoops]);
    expect(document.querySelector("[data-bag-addon]")?.getAttribute("data-bag-addon")).toBe("toggle-link-chain");
  });
});
