import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { OFFER_WORDS } from "@/lib/theOffer";

/*
  The free Toggle Link Chain comes with every order of ₹5,000 or more after
  the offer (lib/giftOffer.ts; the owner, 30 Dec 2026), and the calm bag, the
  one shoppers have, says so. The former bag, in both of its looks, has no
  place for it: it shows no gift at any size or total and says nothing of one,
  and the chain is offered beside the bag like any other piece, free only when
  it is the lower-priced one of two. The cart is a stand-in; nothing reaches
  Shopify. What is handed to the checkout is lib/fastrr.test.ts and
  lib/giftOffer.test.ts.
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

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  look.value = "c";
  live.value = { jewellery: catalogue, isLoading: false };
});
afterEach(cleanup);


/* One piece, two, and three that come to ₹8,448 with the ₹1,951 one free:
   2,399 + 6,049, well over the ₹5,000 the chain comes from. */
const bags = [[hoops], [bracelet, hoops], [bracelet, { ...hoops, price: 6049, priceLabel: "₹6,049" }, line("verdant-eternity-band", "Verdant Eternity Band", 1951)]];

describe.each(["c", "now"] as const)("no gift in the former bag, look %s", (which) => {
  beforeEach(() => {
    look.value = which;
  });

  it("at any size and total: no line for one, no word of one, only the pieces she chose", () => {
    for (const items of bags) {
      open(items);
      expect(document.querySelectorAll("[data-bag-list] [data-line]")).toHaveLength(items.length);
      expect(document.querySelector("[data-gift-line], [data-gift-card], [data-chain-gift], [data-gift]")).toBeNull();
      expect(document.body.textContent).not.toMatch(/free chain|free gift|worth ₹|₹[45],000|to go/i);
      cleanup();
    }
  });

  /* With the offer the lower-priced one of two is free. Beside hoops of ₹1,049
     that is the ₹999 chain, and there is ₹1,049 to pay as before; beside hoops
     of ₹699 it is the hoops, and the chain is paid for at its own price: ₹999,
     ₹300 more than before. */
  it.each([
    [1049, "Your total stays the same"],
    [699, "Adds ₹300 to your total"],
  ])("offers the chain like any other piece beside hoops of ₹%i, and not as a gift", (price, says) => {
    open([{ ...hoops, price, priceLabel: `₹${price.toLocaleString("en-IN")}` }]);
    const chain = document.querySelector('[data-goes="toggle-link-chain"], [data-bag-addon="toggle-link-chain"]');
    expect(chain).not.toBeNull();
    expect(chain?.textContent).toMatch(/Toggle Link Chain/);
    expect(chain?.querySelector("[data-addon-effect]")?.textContent).toContain(says);
    /* "Free" is a word of the offer's own sentence over it, and of nothing else. */
    expect(chain?.textContent?.replace(OFFER_WORDS.odd, "")).not.toMatch(/free|gift/i);
  });
});
