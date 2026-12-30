import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { OFFER_WORDS } from "@/lib/theOffer";

/*
  What the renewed layer adds to the bag (25 Nov 2026): one piece that goes
  with it, one tap away, priced by what it does to this bag; and the total
  before the offer, struck, beside the one that is charged. The cart is a
  stand-in (nothing reaches Shopify); the rupees are the bag's own resolver's.

  The offer (lib/theOffer.ts) makes one of every two pieces free, the one that
  costs less. Here that is the hoops at ₹1,049 beside the bracelet at ₹2,399:
  of ₹3,448 there is ₹2,399 to pay, 30% less.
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
/* The row under a line's name: the price struck, then what is off that line. */
const linePrices = () => [...document.querySelectorAll("[data-line-price]")].map((row) => row.textContent);
const struck = (price: string, off: string) => `was ${price}${off} off`;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  look.value = "c";
  live.value = { jewellery: catalogue, isLoading: false };
});
afterEach(cleanup);

/* The bag now offers a row of pieces (look/ShowBag, bagShowpiece.test.tsx). */
describe("the former bag's suggestion (?look=now): one piece that goes with it", () => {
  beforeEach(() => {
    look.value = "now";
  });

  it("offers the chain beside the hoops, at the foot of the list, with what it adds to this bag", () => {
    open([hoops]);
    const row = document.querySelector("[data-bag-list] [data-bag-addon]") as HTMLElement;
    expect(row.getAttribute("data-bag-addon")).toBe("toggle-link-chain");
    /* "Add one more: the lower-priced one is free". */
    expect(row.textContent).toContain(OFFER_WORDS.odd);
    expect(row.textContent).toMatch(/Toggle Link Chain/);
    /* 1,049 + 999 = 2,048, and the 999 is the free one: 1,049 to pay, as
       before. It adds nothing, and that is said in words, not as "Adds ₹0". */
    expect(row.querySelector("[data-addon-effect]")?.textContent).toBe("Your total stays the same");
    expect(row.querySelector("del")).toBeNull();
    /* It comes after the lines, inside the part that scrolls. */
    const list = document.querySelector("[data-bag-list]") as HTMLElement;
    expect(list.lastElementChild).toBe(row);
  });

  it("adds it on a tap and notes it for the session record", async () => {
    open([hoops]);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Add Toggle Link Chain to bag" })));
    expect(cart.calls.addItem).toHaveBeenCalledTimes(1);
    expect((cart.calls.addItem.mock.calls[0] as unknown as [{ id: string; price: number }])[0]).toMatchObject({ id: "toggle-link-chain", price: 999 });
    expect(clarity.event).toHaveBeenCalledWith("bag_pair_added");
  });

  /* A third piece is one to pay for again: there is no step to sell it by. */
  it("offers nothing more once the bag has the offer", () => {
    open([hoops, bracelet]);
    expect(document.querySelector("[data-bag-addon]")).toBeNull();
  });

  it("offers nothing when the catalogue has no match, and nothing in an empty bag", () => {
    live.value = { jewellery: [catalogue[1]], isLoading: false };
    open([hoops]);
    expect(document.querySelector("[data-bag-addon]")).toBeNull();
    cleanup();
    live.value = { jewellery: catalogue, isLoading: false };
    open([]);
    expect(document.querySelector("[data-bag-addon]")).toBeNull();
  });

  it("waits while the bag is busy", () => {
    open([hoops], { isLoading: true });
    expect((screen.getByRole("button", { name: "Add Toggle Link Chain to bag" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("the bag's total, against the total before the offer", () => {
  it("strikes the pre-offer total beside the one charged, once an offer applies", () => {
    open([hoops, bracelet]);
    /* 1,049 + 2,399, less the hoops. */
    expect(text("[data-total]")).toBe("₹2,399");
    expect(text("[data-total-was]")).toBe("was ₹3,448");
    expect(document.querySelector("[data-total-was]")?.tagName).toBe("DEL");

  });

  it("strikes nothing while nothing is off", () => {
    open([hoops]);
    expect(text("[data-total]")).toBe("₹1,049");
    expect(document.querySelector("[data-total-was]")).toBeNull();
  });

  it("keeps tax beside the total and omits delivery clutter", () => {
    open([hoops]);
    expect(document.querySelector("[data-bag-foot]")?.firstElementChild?.textContent).toMatch(/^Totalincl\. 3% GST/);
    expect(document.querySelector("[data-bag-terms]")).toBeNull();
  });

  /* The chain's row heading already says what the next piece does; the foot
     does not say it a second time. */
  it("does not repeat the next step in the foot while a suggestion says it", () => {
    open([hoops]);
    expect(document.querySelector("[data-bag-addon]")).not.toBeNull();
    expect(document.querySelector("[data-next-rung]")).toBeNull();
  });
});

/* The product page says "₹1,049, MRP ₹1,749, 40% off". The bag kept the
   price and forgot the MRP, so the largest saving she had been shown was
   gone at the moment of paying (the conversion review, 25 Nov 2026). */
describe("the bag keeps the saving against MRP the product page showed", () => {
  const withMrp = () => {
    live.value = {
      jewellery: [
        { ...catalogue[0], compareAtPrice: 3999 },
        { ...catalogue[1], compareAtPrice: 1749 },
        catalogue[2],
      ],
      isLoading: false,
    };
  };

  it("one piece: its MRP struck on the line and at the total, and the saving named as against MRP", () => {
    withMrp();
    open([hoops]);
    expect(text("[data-line-price]")).toBe("was ₹1,74940% off");
    expect(text("[data-total]")).toBe("₹1,049");
    expect(text("[data-total-was]")).toBe("was ₹1,749");

  });

  it("two pieces: one saving, the offer inside it, and each line's rate worked against its MRP", () => {
    withMrp();
    open([hoops, bracelet]);
    /* At MRP the two are 1,749 + 3,999 = 5,748; the bracelet alone is to pay. */
    expect(text("[data-total]")).toBe("₹2,399");
    expect(text("[data-total-was]")).toBe("was ₹5,748");

    /* The rate beside a struck MRP is what the piece costs against that MRP:
       all of it off the free hoops, and 2,399 of 3,999 is 40% off. The bag's
       own 30% beside them would be the wrong sum. */
    expect(linePrices()).toEqual([struck("₹1,749", "100%"), struck("₹3,999", "40%")]);
    expect(text("[data-bag-list]")).not.toContain("30% off");
  });

  it("a piece the catalogue has no MRP for keeps the price it replaces, and the totals still add up", () => {
    live.value = { jewellery: [{ ...catalogue[0], compareAtPrice: 3999 }, catalogue[1], catalogue[2]], isLoading: false };
    open([hoops, bracelet]);
    expect(text("[data-total]")).toBe("₹2,399");
    /* 1,049 at its price and 3,999 at its MRP. */
    expect(text("[data-total-was]")).toBe("was ₹5,048");
    /* The hoops are free: all of their ₹1,049 is off, not the bag's 30%. */
    expect(linePrices()).toEqual([struck("₹1,049", "100%"), struck("₹3,999", "40%")]);
  });

  it("an MRP that is not above the price is not an MRP", () => {
    live.value = { jewellery: [catalogue[0], { ...catalogue[1], compareAtPrice: 1049 }, catalogue[2]], isLoading: false };
    open([hoops]);
    expect(document.querySelector("[data-total-was]")).toBeNull();
    expect(document.querySelector("[data-you-save]")).toBeNull();
  });

  it("carries the renewed layer's stylesheet with the clean one, so the marks and the motion are drawn on every page", () => {
    open([hoops]);
    const sheet = document.querySelector('[role="dialog"]') as HTMLElement;
    const styles = [...sheet.children].filter((child) => child.tagName === "STYLE");
    expect(styles.map((style) => (style.hasAttribute("data-nf-clean") ? "clean" : style.hasAttribute("data-nf-renew") ? "renew" : "?"))).toEqual(["clean", "renew"]);
  });
});
