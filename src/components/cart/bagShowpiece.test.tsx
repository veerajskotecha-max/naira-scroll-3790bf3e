import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";

/*
  The Showpiece bag (lib/look.ts), every shopper's since 23 Dec 2026. The
  offer is a row of stones, the free chain is shown with its photograph before
  and after it is earned, pieces are offered at any size of bag, and the foot
  is shorter. Every figure is worked out as it was before. The former bag (the
  last block) is kept behind ?look=now. The cart is a stand-in; nothing
  reaches Shopify.
*/
type Line = { id: string; variantId: string; name: string; price: number; priceLabel: string; currencyCode: string; image: string; quantity: number; lineId: string | null; selectedOptions?: Array<{ name: string; value: string }> };
const line = (id: string, name: string, price: number, more: Partial<Line> = {}): Line => ({
  id, variantId: `gid://shopify/ProductVariant/${id}`, name, price, priceLabel: `₹${price.toLocaleString("en-IN")}`, currencyCode: "INR", image: `${id}.jpg`, quantity: 1, lineId: `line-${id}`, ...more,
});
const gold = "18k gold plated · surgical stainless steel";
const silver = "Rhodium coated · surgical stainless steel";
const piece = (handle: string, name: string, category: JewelPiece["category"], price: number, materials: string, extra: Partial<JewelPiece> = {}): JewelPiece => ({
  handle, name, category, sku: "", number: "1", price, priceLabel: `₹${price.toLocaleString("en-IN")}`, variantId: `gid://shopify/ProductVariant/${handle}`,
  availableForSale: true, image: `https://cdn.shopify.com/${handle}.jpg`, blurb: "", materials, ...extra,
});
const catalogue = [
  piece("prism-riviere-bracelet", "Prism Rivière Bracelet", "Bracelets", 2399, silver),
  piece("woven-gold-hoops", "Woven Gold Hoops", "Earrings", 1049, gold),
  piece("petal-flower-studs", "Petal Flower Studs", "Earrings", 1299, gold),
  piece("bold-nocturne-chain", "Bold Nocturne Chain", "Necklaces", 1899, gold),
  piece("toggle-link-chain", "Toggle Link Chain", "Necklaces", 999, gold),
  piece("baguette-eternity-band", "Baguette Eternity Band", "Rings", 899, gold, {
    options: [{ name: "Stone", values: ["Emerald", "Amethyst"] }, { name: "Size", values: ["US 6", "US 7"] }],
  }),
  /* Sold in stones, each with its own photograph and price; ruby leads the
     listing and is sold out. */
  piece("baguette-huggies", "Baguette Huggies", "Earrings", 1199, gold, {
    image: "https://cdn.shopify.com/huggies-emerald.jpg",
    options: [{ name: "Stone", values: ["Ruby", "Emerald", "Amethyst"] }],
    variants: [
      { id: "gid://shopify/ProductVariant/huggies-ruby", title: "Ruby", availableForSale: false, price: 1199, options: { "Stone": "Ruby" }, image: "https://cdn.shopify.com/huggies-ruby.jpg" },
      { id: "gid://shopify/ProductVariant/huggies-emerald", title: "Emerald", availableForSale: true, price: 1199, options: { "Stone": "Emerald" }, image: "https://cdn.shopify.com/huggies-emerald.jpg" },
      { id: "gid://shopify/ProductVariant/huggies-amethyst", title: "Amethyst", availableForSale: true, price: 1299, options: { "Stone": "Amethyst" }, image: "https://cdn.shopify.com/huggies-amethyst.jpg" },
    ],
  }),
];
const hoops = line("woven-gold-hoops", "Woven Gold Hoops", 1049);
const bracelet = line("prism-riviere-bracelet", "Prism Rivière Bracelet", 2399);
const studs = line("petal-flower-studs", "Petal Flower Studs", 1299);
const band = line("baguette-eternity-band", "Baguette Eternity Band", 899, { selectedOptions: [{ name: "Stone", value: "Amethyst" }, { name: "Size", value: "US 6" }] });

const look = vi.hoisted(() => ({ value: "c" as "c" | "now" }));
vi.mock("@/lib/look", async (original) => ({ ...(await original<typeof import("@/lib/look")>()), useLook: () => look.value }));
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
const one = (selector: string) => document.querySelector<HTMLElement>(selector);
const text = (selector: string) => one(selector)?.textContent ?? null;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  look.value = "c";
  live.value = { jewellery: catalogue, isLoading: false };
});
afterEach(cleanup);

describe("the Showpiece bag: the offer as a row of stones", () => {
  it("stands where the ladder stood, and does not shrink with the sheet", () => {
    open([hoops]);
    expect(one("[data-ladder]")).toBeNull();
    const row = one('[data-stack="bag"]');
    expect(row).not.toBeNull();
    expect(row?.nextElementSibling?.hasAttribute("data-bag-list") || row?.parentElement?.querySelector("[data-bag-list]")).toBeTruthy();
    expect([...document.querySelectorAll("[data-setting]")].map((el) => el.getAttribute("data-state"))).toEqual(["set", "open", "open", "open"]);
  });

  it("sets one stone for each piece, a line of two counted twice", () => {
    open([{ ...hoops, quantity: 2 }, bracelet]);
    expect([...document.querySelectorAll("[data-setting]")].map((el) => el.getAttribute("data-state"))).toEqual(["set", "set", "set", "open"]);
    expect(text('[data-stack="bag"] [role="status"]')).toMatch(/^20% off your bag, the best price\. ₹\d[\d,]* more for the free chain$/);
  });

  it("a line that names only a size carries no swatch: a swatch sits beside a colour's word", () => {
    open([{ ...hoops, selectedOptions: [{ name: "Size", value: "US 6" }] }]);
    const options = [...document.querySelectorAll("[data-bag-list] p")].find((p) => p.textContent?.includes("US 6"));
    expect(options).toBeTruthy();
    expect(options?.querySelector(".gm")).toBeNull();
  });

  it("a line with a colour carries its own mark before it", () => {
    open([band]);
    const options = [...document.querySelectorAll("[data-bag-list] p")].find((p) => p.textContent?.includes("Amethyst"));
    expect(options?.querySelector(".gm.sp-linemark")).not.toBeNull();
    expect(options?.querySelector(".gm")?.getAttribute("data-kind")).toBe("stone");
  });
});

describe("the Showpiece bag: the free chain", () => {
  it("is shown before it is earned, with what it is worth and what earns it; the row above says how far", () => {
    open([hoops]);
    const gift = one("[data-bag-list] [data-gift-card]");
    expect(gift?.getAttribute("data-gift-card")).toBe("ahead");
    expect(gift?.hasAttribute("data-gift-line")).toBe(false);
    expect(gift?.textContent).toBe("A gift worth ₹999Toggle Link ChainFree when your bag reaches ₹4,000 after discounts");
    /* The distance is said once, where it is always in view. */
    expect(gift?.textContent).not.toMatch(/to go/);
    expect(text('[data-stack="bag"] .sp-stack__steps li[data-gift]')).toMatch(/₹2,951 to go$/);
    expect(gift?.querySelector("img")?.getAttribute("src")).toMatch(/toggle-link-chain/);
    expect(gift?.querySelector<HTMLElement>(".sp-gift__meter")?.style.getPropertyValue("--p")).toBe(String(1049 / 4000));
  });

  it("is the order's free line once the pieces come to ₹4,000 after the offer", () => {
    /* 2,399 + 2,049 = 4,448 at 10% is 4,003.20 → ₹4,003. */
    open([bracelet, { ...hoops, price: 2049, priceLabel: "₹2,049" }]);
    const gift = one("[data-bag-list] [data-gift-line]");
    expect(gift?.getAttribute("data-gift-card")).toBe("earned");
    expect(gift?.textContent).toMatch(/Your free gift/);
    expect(gift?.textContent).toMatch(/Added to your order at checkout/);
    expect(gift?.querySelector("del")?.textContent).toBe("worth ₹999");
    expect(gift?.textContent).toMatch(/Free$/);
    expect(gift?.querySelector(".sp-gift__meter")).toBeNull();
  });

  it("is never offered for sale beside the bag working toward it", () => {
    open([hoops]);
    expect(one('[data-goes="toggle-link-chain"]')).toBeNull();
  });
});

describe("the Showpiece bag: the pieces that go with it", () => {
  it("each says what it would do to this bag, by the bag's own arithmetic", () => {
    open([hoops]);
    const card = one('[data-goes="prism-riviere-bracelet"]');
    /* 1,049 + 2,399 = 3,448 at 10% is 3,103.20 → ₹3,103: 2,054 more than now. */
    expect(card?.getAttribute("data-earns")).toBe("more");
    expect(card?.querySelector(".sp-goes__why")?.textContent).toBe("Takes your bag to 10% off");
    expect(card?.querySelector("[data-addon-effect]")?.textContent).toBe("Adds ₹2,054 to your total");
    expect(one("[data-goes-with]")?.hasAttribute("data-pinned")).toBe(true);
  });

  it("are still offered at three pieces, where a piece can earn the free chain", () => {
    open([bracelet, hoops, studs]);
    /* 4,747 at 20% is ₹3,798: the necklace takes it past ₹4,000. */
    const card = one('[data-goes="bold-nocturne-chain"]');
    expect(card?.getAttribute("data-earns")).toBe("gift");
    expect(card?.querySelector(".sp-goes__why")?.textContent).toBe("Earns your free chain");
    /* A necklace and a second pair of hoops go with all three; a bracelet or more studs do not. */
    expect([...document.querySelectorAll("[data-goes]")].map((el) => el.getAttribute("data-goes")).sort()).toEqual(["baguette-huggies", "bold-nocturne-chain"]);
  });

  it("a piece sold in colours is offered in the colour chosen in the bag: pictured, priced, linked and added as that colour", async () => {
    open([band]);
    const card = one('[data-goes="baguette-huggies"]') as HTMLElement;
    expect(card.getAttribute("data-colour")).toBe("Amethyst");
    expect(card.querySelector("img")?.getAttribute("src")).toMatch(/huggies-amethyst/);
    expect(card.querySelector("a.sp-goes__name")?.getAttribute("href")).toBe("/jewellery/baguette-huggies?colour=amethyst");
    expect(card.querySelector(".sp-goes__name .gm")?.getAttribute("data-kind")).toBe("stone");
    /* 899 + 1,299 = 2,198 at 10% is 1,978.20 → ₹1,978: 1,079 more than now. */
    expect(card.querySelector("[data-addon-effect]")?.textContent).toBe("Adds ₹1,079 to your total");
    const add = card.querySelector("button") as HTMLElement;
    expect(add.getAttribute("aria-label")).toBe("Add Baguette Huggies, Amethyst, to bag");
    await act(async () => {
      fireEvent.click(add);
    });
    expect((cart.calls.addItem.mock.calls as unknown[][])[0][0]).toMatchObject({
      id: "baguette-huggies",
      variantId: "gid://shopify/ProductVariant/huggies-amethyst",
      price: 1299,
      selectedOptions: [{ name: "Stone", value: "Amethyst" }],
    });
  });

  it("and in the colour pictured when the bag has chosen none: never the sold-out one", () => {
    open([hoops]);
    const card = one('[data-goes="baguette-huggies"]') as HTMLElement;
    expect(card.getAttribute("data-colour")).toBe("Emerald");
    expect(card.querySelector("img")?.getAttribute("src")).toMatch(/huggies-emerald/);
  });

  it("one tap adds the piece, with the bag's own add, and notes it for the session record", async () => {
    open([hoops]);
    await act(async () => {
      fireEvent.click(one('[data-goes="prism-riviere-bracelet"] button') as HTMLElement);
    });
    expect(cart.calls.addItem).toHaveBeenCalledTimes(1);
    expect((cart.calls.addItem.mock.calls as unknown[][])[0][0]).toMatchObject({ id: "prism-riviere-bracelet", price: 2399 });
    expect(clarity.event).toHaveBeenCalledWith("bag_pair_added");
  });

  it("wait while the bag is busy", () => {
    open([hoops], { isLoading: true });
    const adds = [...document.querySelectorAll<HTMLButtonElement>("[data-goes] button")];
    expect(adds.length).toBeGreaterThan(0);
    for (const add of adds) expect(add.disabled).toBe(true);
  });

  it("are not there when the catalogue has none that go, nor in an empty bag", () => {
    live.value = { jewellery: [catalogue[1]], isLoading: false };
    open([hoops]);
    expect(one("[data-goes-with], [data-bag-addon]")).toBeNull();
    cleanup();
    live.value = { jewellery: catalogue, isLoading: false };
    open([]);
    expect(one("[data-goes-with], [data-bag-addon]")).toBeNull();
  });

  it("scroll with the list, unpinned, once nothing here earns anything more", () => {
    /* Three pieces at 20% with the chain earned: a fourth earns nothing new. */
    open([bracelet, { ...hoops, price: 2049, priceLabel: "₹2,049" }, studs]);
    const row = one("[data-goes-with]");
    expect(row).not.toBeNull();
    expect(row?.hasAttribute("data-pinned")).toBe(false);
    expect(row?.hasAttribute("data-bag-addon")).toBe(false);
    expect(row?.querySelector(".sp-goes__why")?.textContent).toBe("Goes with your bag");
  });
});

describe("the Showpiece bag: the foot", () => {
  it("says the total in the button, shipping beside the tax, and the rating and ways to pay on one row above it", () => {
    open([hoops]);
    const foot = one("[data-bag-foot]") as HTMLElement;
    expect(foot.querySelector("[data-checkout]")?.textContent).toBe("Checkout₹1,049");
    expect(foot.textContent).toMatch(/incl\. .+ · Free shipping/);
    const trust = foot.querySelector("[data-bag-trust]") as HTMLElement;
    expect(trust.className).toBe("sp-trust");
    expect(trust.querySelector("[data-rating-line]")?.textContent).toMatch(/^★Rated 4\.5\/5 · 10,000\+ clients$/);
    expect(trust.querySelector("[data-pay-line] .nc-sr")?.textContent).toBe("Pay by UPI, Visa, Mastercard or cash on delivery.");
    /* Above the button, as the owner asked (16 Nov 2026). */
    expect(trust.compareDocumentPosition(foot.querySelector("[data-checkout]") as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe("the former bag (?look=now) is as it was", () => {
  beforeEach(() => {
    look.value = "now";
  });

  it("keeps its ladder, its one suggestion and its plain Checkout", () => {
    open([hoops]);
    expect(one("[data-ladder]")).not.toBeNull();
    expect(one("[data-stack], [data-gift-card], [data-goes-with], .sp-trust, .sp-linemark")).toBeNull();
    expect(one("[data-bag-addon]")?.getAttribute("data-bag-addon")).toBe("toggle-link-chain");
    expect(text("[data-checkout]")).toBe("Checkout");
    expect(one("[data-bag-foot]")?.textContent).not.toMatch(/Free shipping/);
  });

  it("shows no gift until it is earned, and then its plain line", () => {
    open([hoops]);
    expect(one("[data-gift-line]")).toBeNull();
    cleanup();
    open([bracelet, { ...hoops, price: 2049, priceLabel: "₹2,049" }]);
    expect(text("[data-gift-line]")).toMatch(/Free gift, added to your order at checkout/);
  });

  it("offers nothing at three pieces, and a line's choices carry no mark", () => {
    open([bracelet, hoops, band]);
    expect(one("[data-bag-addon]")).toBeNull();
    expect(one("[data-bag-list] .gm")).toBeNull();
  });
});
