import { useEffect } from "react";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider, useCart } from "@/contexts/CartContext";
import CartDrawerNext from "./CartDrawerNext";

/*
  The top of the offer, in the bag. Since 25 Nov 2026 it is three pieces at
  20% (BUY3 in Shopify, "3 or more"): the owner took Buy 4 and its 30% away
  ("so only buy 2 and 3 remain! 10 and 20% offer shown as extra discount on
  current discount"). A bag of four or five must SHOW 20%, to the rupee, by
  the same resolver and rounding as the code Fastrr is handed, say it as
  extra, and name no fourth step. (This file was bagBuy4.test.tsx while four
  pieces took 30%.) Shopify is only read here.

  Worked by hand: ₹1,499 + ₹2,399 + ₹1,799 + ₹1,299 = ₹6,996; at 20% that is
  ₹5,596.80, so ₹5,597, and ₹1,399 saved. With ₹999 more, ₹7,995 at 20% is
  ₹6,396, and ₹1,599 saved.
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
/* The row of stones (look/ShowStack): what each setting holds, the gift's last,
   and what each step under it says. */
const settings = () => [...document.querySelectorAll('[data-stack="bag"] [data-setting]')].map((set) => set.getAttribute("data-state"));
const steps = () => [...document.querySelectorAll('[data-stack="bag"] .sp-stack__steps > li')].map((li) => `${li.querySelector("b")?.firstChild?.textContent}: ${li.getAttribute("data-state")}`);
const lineTotals = () => [...document.querySelectorAll("[data-line-total]")].map((t) => Number(t.textContent?.replace(/[₹,]/g, "")));

describe("the bag at the top of the offer: three pieces or more, extra 20%", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    look.value = "c";
  });
  afterEach(cleanup);

  /* The bag every shopper has: the same rupees, the offer as a row of stones. */
  it("shows an extra 20% off at four pieces, to the rupee, with every step earned and no fourth", async () => {
    await openBagWith(PRICES.slice(0, 4));
    expect(text("[data-total]")).toBe("₹5,597");
    expect(text("[data-checkout]")).toBe("Checkout₹5,597");
    const lines = [...document.querySelectorAll("[data-line-price]")].map((p) => p.textContent);
    expect(lines).toHaveLength(4);
    lines.forEach((line) => expect(line).toMatch(/20% off$/));
    expect(lineTotals().reduce((a, b) => a + b, 0)).toBe(5597);
    /* Three settings for the pieces, one for the gift: ₹5,597 has earned it. */
    expect(settings()).toEqual(["set", "set", "set", "set"]);
    expect(steps()).toEqual(["10% off: earned", "20% off: earned", "Free chain: earned"]);
    expect(document.body.textContent).not.toMatch(/Buy 4|30%|fourth piece/i);
    expect(text('[data-stack="bag"]')).not.toMatch(/sitewide sale|live today|sale is live|ends today|black friday|up to/i);
  });

  it("keeps 20% at five pieces, and shows it at three", async () => {
    await openBagWith(PRICES);
    expect(text("[data-total]")).toBe("₹6,396");
    expect(steps()).toEqual(["10% off: earned", "20% off: earned", "Free chain: earned"]);
    cleanup();
    localStorage.clear();
    /* ₹5,697 at 20% is ₹4,557.60, so ₹4,558: over ₹4,000, so the chain is earned too. */
    await openBagWith(PRICES.slice(0, 3));
    expect(text("[data-total]")).toBe("₹4,558");
    expect(settings()).toEqual(["set", "set", "set", "set"]);
    expect(document.querySelector("[data-gift-line]")?.textContent).toMatch(/Toggle Link Chain/);
  });

  it("shows an extra 10% at two pieces, with 20% the one step ahead and the chain's distance said", async () => {
    await openBagWith(PRICES.slice(0, 2));
    /* ₹3,898 at 10% is ₹3,508.20, so ₹3,508: ₹492 short of the chain. */
    expect(text("[data-total]")).toBe("₹3,508");
    expect(settings()).toEqual(["set", "set", "open", "open"]);
    expect(steps()).toEqual(["10% off: earned", "20% off: next", "Free chain: later"]);
    expect(text('[data-stack="bag"] .sp-stack__steps > li[data-gift]')).toMatch(/₹492 to go$/);
    expect(document.querySelector("[data-gift-line]")).toBeNull();
  });
});

describe("the former bag at the top of the offer (?look=now)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    look.value = "now";
  });
  afterEach(cleanup);

  it("shows an extra 20% off at four pieces, to the rupee, and no fourth step", async () => {
    await openBagWith(PRICES.slice(0, 4));
    expect(text("[data-total]")).toBe("₹5,597");

    const lines = [...document.querySelectorAll("[data-line-price]")].map((p) => p.textContent);
    expect(lines).toHaveLength(4);
    lines.forEach((line) => expect(line).toMatch(/20% off$/));
    // Each line's offer price, from the bag's one rounded total: they add up to it.
    const totals = [...document.querySelectorAll("[data-line-total]")].map((t) => Number(t.textContent?.replace(/[₹,]/g, "")));
    expect(totals.reduce((a, b) => a + b, 0)).toBe(5597);
    // The bag sits on the top rung, Buy 3; the one under it is passed, and the line is full.
    expect(rungs("")).toEqual(["2", "3"]);
    expect(rungs("[data-current]")).toEqual(["3"]);
    expect(rungs("[data-reached]")).toEqual(["2", "3"]);
    expect((document.querySelector('[data-ladder] .rn-milestones__track > span') as HTMLElement).style.width).toBe("100%");
    // Nothing in the bag still names Buy 4 or the rate only it gave.
    expect(document.body.textContent).not.toMatch(/Buy 4|30%|fourth piece/i);
    // The strip carries the owner's one line above the steps (CartDrawerNext.test.tsx pins its
    // words; it was "Black Friday sale is live!…" until 2 Dec 2026) and nothing more: no line
    // that a sale is live or ends today.
    expect(document.querySelector("[data-ladder] > p")).toBeNull();
    expect(text("[data-ladder]")).not.toMatch(/sitewide sale|live today|sale is live|ends today|black friday|up to/i);
  });

  it("keeps 20% at five pieces", async () => {
    await openBagWith(PRICES);
    expect(text("[data-total]")).toBe("₹6,396");

    expect(rungs("[data-current]")).toEqual(["3"]);
  });

  /* Two ₹1,499 pieces on one line, with ₹2,399 and ₹1,199: ₹6,596 at 20% is
     ₹5,276.80, so ₹5,277. The bag's leftover rupee lands on the pair (its
     exact 2,398.40 has the largest fraction; the others are 1,919.20 and
     959.20), so the pair's line is ₹2,399. Halving that line would read
     ₹1,200 each (1,199.50, rounded up) while the product page's Buy 3 column
     says ₹1,199 and Shopify charges ₹1,199.20 a piece. Each is one piece at
     20%, rounded on its own. */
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
    expect(text("[data-total]")).toBe("₹5,277");
    const first = document.querySelector("[data-line]") as HTMLElement;
    expect(first.querySelector("[data-line-total]")?.textContent).toBe("₹2,399");
    expect(first.querySelector("[data-line-price]")?.textContent).toBe("was ₹1,499₹1,199 each20% off");
    // The lines still add up to the bag's total.
    const totals = [...document.querySelectorAll("[data-line-total]")].map((t) => Number(t.textContent?.replace(/[₹,]/g, "")));
    expect(totals.reduce((a, b) => a + b, 0)).toBe(5277);
  });

  /* Three pieces reach the top: ₹1,499 + ₹2,399 + ₹1,799 = ₹5,697, at 20%
     ₹4,557.60, so ₹4,558 and ₹1,139 saved. The line is full; there is no
     further step to show. ₹4,558 is over ₹4,000, so the chain is earned too
     (from 11 Dec 2026), and the bag lists it as a free line. */
  it("shows an extra 20% at three pieces, the top of the offer", async () => {
    await openBagWith(PRICES.slice(0, 3));
    expect(text("[data-total]")).toBe("₹4,558");

    expect(rungs("[data-current]")).toEqual(["3"]);
    expect(rungs("[data-reached]")).toEqual(["2", "3"]);
    expect(document.querySelector("[data-chain-gift][data-reached]")).not.toBeNull();
    expect(document.querySelector("[data-gift-line]")?.textContent).toMatch(/Toggle Link Chain/);
  });

  /* Two pieces sit on the first step: ₹1,499 + ₹2,399 = ₹3,898, at 10%
     ₹3,508.20, so ₹3,508 and ₹390 saved, with Buy 3 still ahead. */
  it("shows an extra 10% at two pieces, with Buy 3 still ahead", async () => {
    await openBagWith(PRICES.slice(0, 2));
    expect(text("[data-total]")).toBe("₹3,508");

    expect(rungs("[data-current]")).toEqual(["2"]);
    expect(rungs("[data-reached]")).toEqual(["2"]);
    expect((document.querySelector('[data-ladder] .rn-milestones__track > span') as HTMLElement).style.width).toBe("16.666666666666664%");
  });
});
