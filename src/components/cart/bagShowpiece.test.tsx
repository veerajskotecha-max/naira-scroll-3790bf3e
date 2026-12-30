import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";

/*
  The Showpiece bag (lib/look.ts), every shopper's from 23 Dec 2026 until the
  calm bag took its place. The offer is a row of stones, pieces are offered at
  any size of bag, and the foot is shorter. Every figure is worked out here by
  hand from the offer's own rule (lib/theOffer.ts): one of every two pieces is
  free, always those that cost least. The former bag (the last block) is kept
  behind ?look=now. The cart is a stand-in; nothing reaches Shopify.
*/
const adds = (amount: number) => `Adds ₹${amount.toLocaleString("en-IN")} to your total`;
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
    expect([...document.querySelectorAll("[data-setting]")].map((el) => el.getAttribute("data-state"))).toEqual(["set", "open"]);
  });

  it("sets one stone for each piece, a line of two counted twice", () => {
    open([{ ...hoops, quantity: 2 }]);
    expect([...document.querySelectorAll("[data-setting]")].map((el) => el.getAttribute("data-state"))).toEqual(["set", "set"]);
    expect(text('[data-stack="bag"] [role="status"]')).toBe("1 piece free");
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

describe("the Showpiece bag: the pieces that go with it", () => {
  it("each says what it would do to this bag, by the bag's own arithmetic", () => {
    open([hoops]);
    const card = one('[data-goes="prism-riviere-bracelet"]');
    /* The ₹1,049 hoops are free beside the ₹2,399 bracelet, 30% of ₹3,448:
       ₹2,399 to pay, ₹1,350 more than the hoops alone. */
    expect(card?.getAttribute("data-earns")).toBe("more");
    expect(card?.querySelector(".sp-goes__why")?.textContent).toBe("Takes your bag to 30% off");
    expect(card?.querySelector("[data-addon-effect]")?.textContent).toBe(adds(1350));
    expect(one("[data-goes-with]")?.hasAttribute("data-pinned")).toBe(true);
  });

  /* Three pieces, one of them free: 2,399 + 1,299 = 3,698 to pay, the 1,049
     free. A fourth makes it two. */
  it("are still offered at three pieces, where one more brings the second free one", () => {
    open([bracelet, hoops, studs]);
    /* A dearer one, at 1,899: the 1,049 and the 1,299 are free, 2,348 of 6,646
       or 35%, and 2,399 + 1,899 = 4,298 are to pay, 600 more. */
    const card = one('[data-goes="bold-nocturne-chain"]');
    expect(card?.getAttribute("data-earns")).toBe("more");
    expect(card?.querySelector(".sp-goes__why")?.textContent).toBe("Takes your bag to 35% off");
    expect(card?.querySelector("[data-addon-effect]")?.textContent).toBe(adds(600));
    /* The chain at 999 is itself one of the two free ones: 3,698 to pay as before. */
    expect(one('[data-goes="toggle-link-chain"] [data-addon-effect]')?.textContent).toBe("Your total stays the same");
    /* A necklace and a second pair of hoops go with all three; a bracelet or more studs do not. */
    expect([...document.querySelectorAll("[data-goes]")].map((el) => el.getAttribute("data-goes")).sort()).toEqual(["baguette-huggies", "bold-nocturne-chain", "toggle-link-chain"]);
  });

  it("a piece sold in colours is offered in the colour chosen in the bag: pictured, priced, linked and added as that colour", async () => {
    open([band]);
    const card = one('[data-goes="baguette-huggies"]') as HTMLElement;
    expect(card.getAttribute("data-colour")).toBe("Amethyst");
    expect(card.querySelector("img")?.getAttribute("src")).toMatch(/huggies-amethyst/);
    expect(card.querySelector("a.sp-goes__name")?.getAttribute("href")).toBe("/jewellery/baguette-huggies?colour=amethyst");
    expect(card.querySelector(".sp-goes__name .gm")?.getAttribute("data-kind")).toBe("stone");
    /* The ₹899 band is free beside the ₹1,299 pair: ₹400 more to pay. */
    expect(card.querySelector("[data-addon-effect]")?.textContent).toBe(adds(400));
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
    /* Two pieces, and the ₹1,049 hoops are the free one: a third is one to pay
       for. The studs add their own ₹1,299. The ₹999 chain costs less than the
       hoops, so it would be the free one and the hoops paid for: ₹1,049 more. */
    open([bracelet, hoops]);
    const row = one("[data-goes-with]");
    expect(row).not.toBeNull();
    expect(row?.hasAttribute("data-pinned")).toBe(false);
    expect(row?.hasAttribute("data-bag-addon")).toBe(false);
    expect(row?.querySelector(".sp-goes__why")?.textContent).toBe("Goes with your bag");
    expect(row?.querySelector("[data-earns]")).toBeNull();
    expect(row?.querySelector('[data-goes="petal-flower-studs"] [data-addon-effect]')?.textContent).toBe(adds(1299));
    expect(row?.querySelector('[data-goes="toggle-link-chain"] [data-addon-effect]')?.textContent).toBe(adds(1049));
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
    expect(one("[data-stack], [data-goes-with], .sp-trust, .sp-linemark")).toBeNull();
    expect(one("[data-bag-addon]")?.getAttribute("data-bag-addon")).toBe("toggle-link-chain");
    expect(text("[data-checkout]")).toBe("Checkout");
    expect(one("[data-bag-foot]")?.textContent).not.toMatch(/Free shipping/);
  });

  it("offers nothing once the bag has the offer, and a line's choices carry no mark", () => {
    open([bracelet, band]);
    expect(one("[data-bag-addon]")).toBeNull();
    expect(one("[data-bag-list] .gm")).toBeNull();
  });
});
