import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider, useCart } from "@/contexts/CartContext";
import { CHAIN_GIFT, CHAIN_GIFT_VARIANT_ID } from "./giftOffer";
import { THE_OFFER } from "./theOffer";

/*
  The shop's one offer on its whole way to the checkout: from the bag as it
  lies in the browser, through the real CartContext, shopify.ts, promo.ts and
  fastrr.ts, to the one call the checkout partner's script gets. Only Shopify
  itself is made up (a cart with lines and codes, behind fetch), and the
  partner's script, which writes down what it is handed.
*/
const track = vi.hoisted(() => vi.fn());
vi.mock("@/lib/pixel", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/pixel")>()), trackPixel: track }));
vi.mock("@/lib/clarity", () => ({ setClarityTag: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

const CART = "gid://shopify/Cart/bag";
/** Where the bag lies in the browser (CartContext). */
const BAG_KEY = "naira-shopify-cart";
const row = (id: string, variant: string, price: number, quantity = 1) => ({ id, variantId: `gid://shopify/ProductVariant/${variant}`, name: id, price, priceLabel: `₹${price}`, currencyCode: "INR", image: "x.webp", quantity, lineId: `gid://shopify/CartLine/${variant}` });
const hoops = row("woven-gold-hoops", "47501786906786", 1499);
const bracelet = row("prism-riviere-bracelet", "47501788348578", 2399);
const ring = row("cushion-halo-ring", "47501788577954", 4999);
type Row = typeof hoops;

/** What Shopify holds: the lines the bag was saved with, and the codes on the cart. */
let shop: { lines: Row[]; codes: string[] };
const buyDirect = vi.fn();

/* A visit: the bag as it was left, the app's start (App.tsx), the bag opened, Checkout tapped. */
const visit = async (saved: Row[], codesOnCart: string[] = []) => {
  shop = { lines: [...saved], codes: codesOnCart };
  localStorage.setItem(BAG_KEY, JSON.stringify({ cartId: CART, checkoutUrl: "https://payments.nairaflore.com/cart/c/bag?key=k", items: saved }));
  const { result } = renderHook(() => useCart(), { wrapper: CartProvider });
  await act(async () => result.current.syncCart());
  await act(async () => result.current.checkout());
  await vi.waitFor(() => expect(buyDirect).toHaveBeenCalledTimes(1));
  const handed = buyDirect.mock.calls[0][0];
  return { bag: result.current.items, handed, to: new URL(handed.fallbackUrl), told: track.mock.calls.find(([event]) => event === "InitiateCheckout")?.[1] };
};
const products = (rows: Row[]) => rows.map((r) => ({ variantId: r.variantId.split("/").pop(), quantity: r.quantity }));
/** What is to pay: the dearer half of the pieces, with an odd number the one in the middle too. */
const charged = (rows: Row[]) => {
  const prices = rows.flatMap((r) => Array<number>(r.quantity).fill(r.price)).sort((a, b) => b - a);
  return prices.slice(0, Math.ceil(prices.length / 2)).reduce((n, price) => n + price, 0);
};
const GIFT = { variantId: CHAIN_GIFT_VARIANT_ID, quantity: 1 };

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.clearAllMocks();
  window.shiprocketCheckoutEvents = { buyDirect };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: { body: string }) => {
      const { query, variables: v } = JSON.parse(init.body);
      const op = /(cartLinesRemove|cartAttributesUpdate|cartDiscountCodesUpdate)\(/.exec(query)?.[1];
      if (op === "cartLinesRemove") shop.lines = shop.lines.filter((l) => !v.lineIds.includes(l.lineId));
      if (op === "cartDiscountCodesUpdate") shop.codes = v.codes;
      const cart = {
        id: CART, checkoutUrl: "https://payments.nairaflore.com/cart/c/bag?key=k", discountCodes: shop.codes.map((code) => ({ code, applicable: true })),
        lines: { edges: shop.lines.map((l) => ({ node: { id: l.lineId, quantity: l.quantity, merchandise: { id: l.variantId }, attributes: [] } })) },
      };
      return new Response(JSON.stringify({ data: op ? { [op]: { cart, userErrors: [] } } : { cart } }));
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete window.shiprocketCheckoutEvents;
});

describe("what the checkout gets for a bag", () => {
  it("of one piece: the piece, no code, and none left on Shopify's cart", async () => {
    const { handed, to, told } = await visit([hoops], [THE_OFFER.code]);
    expect(handed.type).toBe("cart");
    expect(handed.products).toEqual(products([hoops]));
    expect(handed).not.toHaveProperty("couponCode");
    expect(to.searchParams.has("discount")).toBe(false);
    expect(told).toMatchObject({ value: 1499, num_items: 1 });
    await vi.waitFor(() => expect(shop.codes).toEqual([]));
  });

  it.each([
    ["two pieces", [hoops, bracelet]],
    ["two of one piece", [{ ...hoops, quantity: 2 }]],
    ["three pieces", [hoops, bracelet, ring]],
    ["four of one piece", [{ ...hoops, quantity: 4 }]],
  ])("of %s: the pieces and the offer's one code, there and on Shopify's cart", async (_say, rows) => {
    const { handed, to, told } = await visit(rows);
    /* The chain comes with what is to pay, never as one of the pieces: it is in none of the kinds the code is for. */
    const chain = charged(rows) >= CHAIN_GIFT.minimum;
    expect(handed.products).toEqual([...products(rows), ...(chain ? [GIFT] : [])]);
    expect(handed.cartAttributes.free_gift).toBe(chain ? "Toggle Link Chain" : undefined);
    expect(handed.couponCode).toBe(THE_OFFER.code);
    expect(shop.codes).toEqual([THE_OFFER.code]);
    expect(to.searchParams.get("discount")).toBe(THE_OFFER.code);
    /* What Meta is told is what the bag shows and the code leaves. */
    expect(told).toMatchObject({ value: charged(rows) });
  });

  it("of one piece of ₹5,000 or more: the free chain, and no code", async () => {
    const { handed, told } = await visit([{ ...ring, price: 5000 }]);
    expect(handed.products).toEqual([...products([ring]), GIFT]);
    expect(handed).not.toHaveProperty("couponCode");
    expect(told).toMatchObject({ value: 5000, num_items: 1 });
  });
});

describe("what is left of the offers before this one, in a returning shopper's browser", () => {
  it.each(["NAIRA10", "FRIENDSANDFAMILY", "BUY2", "BUY3"])("a kept %s goes nowhere: not to the partner, not onto Shopify's cart, not into the address", async (code) => {
    localStorage.setItem("naira-promo-code", code);
    const one = await visit([hoops], [code]);
    expect(one.handed).not.toHaveProperty("couponCode");
    expect(one.told).toMatchObject({ value: 1499 });
    expect(one.to.search).not.toContain(code);
    await vi.waitFor(() => expect(shop.codes).toEqual([]));
    vi.clearAllMocks();
    const two = await visit([hoops, bracelet], [code]);
    expect(two.handed.couponCode).toBe(THE_OFFER.code);
    expect(two.told).toMatchObject({ value: charged([hoops, bracelet]) });
    expect(shop.codes).toEqual([THE_OFFER.code]);
  });
});
