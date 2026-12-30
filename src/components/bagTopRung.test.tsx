import { useEffect } from "react";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider, useCart } from "@/contexts/CartContext";
import CartDrawerNext from "./CartDrawerNext";

/*
  The shop's one offer in the bag, through the real CartProvider: one of every
  two pieces is free, always those that cost least, to the rupee, by the same
  resolver as the code Fastrr is handed. The amounts are worked out here by
  hand from that rule (lib/theOffer.ts). Shopify is only read here. This is the
  former bag, in its two looks; the calm one has tests of its own.
*/
const mocks = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/shopify", () => ({
  addLineToShopifyCart: vi.fn(),
  createShopifyCart: vi.fn(),
  applyCartDiscountCodes: vi.fn(),
  fetchShopifyCart: mocks.fetch,
  formatCheckoutUrl: (url: string) => url,
  removeLineFromShopifyCart: vi.fn(),
  updateShopifyCartLine: vi.fn(),
  updateCartTrackingAttributes: vi.fn(),
}));
vi.mock("@/lib/fastrr", () => ({ isFastrrEnabled: () => true, primeFastrr: vi.fn(), startFastrrCheckout: vi.fn() }));
vi.mock("@/lib/pixel", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/pixel")>()), trackPixel: vi.fn() }));
vi.mock("@/lib/clarity", () => ({ setClarityTag: vi.fn(), clarityEvent: vi.fn() }));
vi.mock("@/hooks/useLiveJewellery", () => ({ useLiveJewellery: () => ({ jewellery: [], isLive: false, isLoading: false }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/integrations/supabase/lazy", () => ({ getSupabase: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
/* The shop is in the Showpiece look (lib/look.ts). A test that describes the
   bag as it was before 23 Dec 2026, kept behind ?look=now, asks for it. */
const look = vi.hoisted(() => ({ value: "c" as "c" | "now" }));
vi.mock("@/lib/look", async (original) => ({ ...(await original<typeof import("@/lib/look")>()), useLook: () => look.value }));

const PRICES = [1499, 2399, 1799, 1299, 999];
/* The first two of them, three, four and five: what each line costs and what
   they come to. Of two and of three the 1,499 is free, of four the 1,499 and
   the 1,299, of five the 1,299 and the 999. */
const BAGS: Array<[count: number, lines: number[], total: number]> = [
  [2, [0, 2399], 2399],
  [3, [0, 2399, 1799], 4198],
  [4, [0, 2399, 1799, 0], 4198],
  [5, [1499, 2399, 1799, 0, 0], 5697],
];
const item = (price: number, i: number) => ({
  id: `piece-${i}`,
  variantId: `gid://shopify/ProductVariant/${1000 + i}`,
  name: `Piece ${i}`,
  price,
  priceLabel: `₹${price.toLocaleString("en-IN")}`,
  currencyCode: "INR",
  image: "p.jpg",
  quantity: 1,
  lineId: `line-${i}`,
});
const shopifyLine = (price: number, i: number) => ({
  id: `line-${i}`,
  quantity: 1,
  merchandise: { id: `gid://shopify/ProductVariant/${1000 + i}`, price: { amount: `${price}.0` } },
});

const OpenBag = () => {
  const { setDrawerOpen } = useCart();
  useEffect(() => setDrawerOpen(true), [setDrawerOpen]);
  return null;
};

const openBagWith = async (prices: number[]) => {
  localStorage.setItem("naira-shopify-cart", JSON.stringify({ cartId: "cart-1", checkoutUrl: "https://c/1", items: prices.map(item) }));
  mocks.fetch.mockResolvedValue({ checkoutUrl: "https://c/1", lines: { edges: prices.map((p, i) => ({ node: shopifyLine(p, i) })) } });
  const view = render(
    <MemoryRouter>
      <CartProvider>
        <OpenBag />
        <CartDrawerNext />
      </CartProvider>
    </MemoryRouter>,
  );
  await waitFor(() => expect(mocks.fetch).toHaveBeenCalled());
  await act(async () => {});
  return view;
};

const text = (selector: string) => document.querySelector(selector)?.textContent ?? "";
/* The rungs of the former bag's offer strip that carry a mark, by their piece count. */
const rungs = (mark: string) => [...document.querySelectorAll(`[data-ladder] [data-rung]${mark}`)].map((r) => r.getAttribute("data-rung"));
/* The row of stones (look/ShowStack): what each setting holds, and what each
   step under it says. */
const settings = () => [...document.querySelectorAll('[data-stack="bag"] [data-setting]')].map((set) => set.getAttribute("data-state"));
const steps = () => [...document.querySelectorAll('[data-stack="bag"] .sp-stack__steps > li')].map((li) => `${li.querySelector("b")?.firstChild?.textContent}: ${li.getAttribute("data-state")}`);
const lineTotals = () => [...document.querySelectorAll("[data-line-total]")].map((t) => Number(t.textContent?.replace(/[₹,]/g, "")));
const linePrices = () => [...document.querySelectorAll("[data-line-price]")].map((p) => p.textContent);

const sum = (prices: number[]) => prices.reduce((a, b) => a + b, 0);
const inr = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
/* Under the names: the price of each free piece struck, all of it off, and
   nothing under a piece that is paid for in full. */
const freeOnes = (lines: number[]) => lines.flatMap((costs, i) => (costs ? [] : [`was ${inr(PRICES[i])}100% off`]));
/* What the step of two pieces is called. */
const STEP = "1 piece free";
/* No word of an offer that has ended, a rate off every piece included, none of
   the free chain, which this bag has no place for, and no claim of a sale. */
const ENDED = /Buy 3|Buy 4|third piece|fourth piece|extra \d+%|half price|off everything|free chain|NAIRA10|FRIENDSANDFAMILY|sitewide sale|live today|sale is live|ends today|black friday|up to/i;

describe("the bag with the offer on it", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    look.value = "c";
  });
  afterEach(cleanup);

  it.each(BAGS)("with %i pieces one of every two is free, those that cost least, to the rupee, and the lines come to the total", async (count, lines, total) => {
    await openBagWith(PRICES.slice(0, count));
    expect(text("[data-total]")).toBe(inr(total));
    expect(text("[data-checkout]")).toBe(`Checkout${inr(total)}`);
    expect(lineTotals()).toEqual(lines);
    expect(sum(lineTotals())).toBe(total);
    expect(settings()).toEqual(["set", "set"]);
    expect(document.body.textContent).not.toMatch(ENDED);
    expect(linePrices()).toEqual(freeOnes(lines));
    expect(steps()).toEqual([`${STEP}: earned`]);
  });

  it("leaves one piece at its own price, with the offer the one step ahead", async () => {
    await openBagWith([4999]);
    expect(text("[data-total]")).toBe("₹4,999");
    expect(linePrices().join()).not.toMatch(/% off/);
    expect(settings()).toEqual(["set", "open"]);
    expect(document.body.textContent).not.toMatch(ENDED);
    expect(steps()).toEqual([`${STEP}: next`]);
  });

  /* Kept from an earlier visit: worth nothing now, and not shown. */
  it("gives one piece nothing for a code of an ended offer", async () => {
    localStorage.setItem("naira-promo-code", "FRIENDSANDFAMILY");
    await openBagWith([1499]);
    expect(text("[data-total]")).toBe("₹1,499");
    expect(document.body.textContent).not.toMatch(ENDED);
  });
});

describe("the former bag with the offer on it (?look=now)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    look.value = "now";
  });
  afterEach(cleanup);

  it.each([BAGS[0], BAGS[2]])("with %i pieces one of every two is free, those that cost least, and its one step is filled", async (count, lines, total) => {
    await openBagWith(PRICES.slice(0, count));
    expect(text("[data-total]")).toBe(inr(total));
    expect(lineTotals()).toEqual(lines);
    expect(sum(lineTotals())).toBe(total);
    expect(rungs("")).toEqual(["2"]);
    expect(rungs("[data-current]")).toEqual(["2"]);
    expect(rungs("[data-reached]")).toEqual(["2"]);
    expect((document.querySelector("[data-ladder] .rn-milestones__track > span") as HTMLElement).style.width).toBe("100%");
    expect(document.querySelector("[data-ladder] > p")).toBeNull();
    expect(linePrices()).toEqual(freeOnes(lines));
    expect(document.body.textContent).not.toMatch(ENDED);
  });

  it("has one piece half the way to it", async () => {
    await openBagWith([1499]);
    expect(rungs("[data-reached]")).toEqual([]);
    expect((document.querySelector("[data-ladder] .rn-milestones__track > span") as HTMLElement).style.width).toBe("25%");
  });

  /* Two ₹1,499 pieces on one line, with ₹2,399 and ₹1,199: four pieces, so the
     ₹1,199 one is free and one of the pair, and ₹2,399 + ₹1,499 = ₹3,898 are to
     pay. The pair costs ₹1,499, ₹749.50 each, said as ₹750, the figure the
     product page has for two of them, and 50% is off that line. */
  it("prices each piece of a pair as the product page does", async () => {
    const pair = [{ ...item(1499, 0), quantity: 2 }, item(2399, 1), item(1199, 2)];
    localStorage.setItem("naira-shopify-cart", JSON.stringify({ cartId: "cart-1", checkoutUrl: "https://c/1", items: pair }));
    mocks.fetch.mockResolvedValue({
      checkoutUrl: "https://c/1",
      lines: { edges: pair.map((p, i) => ({ node: { ...shopifyLine(p.price, i), quantity: p.quantity } })) },
    });
    render(
      <MemoryRouter>
        <CartProvider>
          <OpenBag />
          <CartDrawerNext />
        </CartProvider>
      </MemoryRouter>,
    );
    await waitFor(() => expect(mocks.fetch).toHaveBeenCalled());
    await act(async () => {});
    expect(text("[data-total]")).toBe("₹3,898");
    expect(lineTotals()).toEqual([1499, 2399, 0]);
    expect(sum(lineTotals())).toBe(3898);
    const first = document.querySelector("[data-line]") as HTMLElement;
    expect(first.querySelector("[data-line-price]")?.textContent).toBe("was ₹1,499₹750 each50% off");
  });
});
