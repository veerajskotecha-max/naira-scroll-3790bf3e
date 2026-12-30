import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { THE_OFFER } from "@/lib/theOffer";
import { CartProvider, useCart } from "./CartContext";

/*
  Buy Now takes the whole bag along (the owner, 29 Dec 2026: "Yes, fix Buy
  now"). For a while it checked out only the piece being viewed: with two
  pieces in the bag, a third bought that way came without them and without the
  offer that more than one piece earns.
*/
const mocks = vi.hoisted(() => ({ add: vi.fn(), update: vi.fn(), create: vi.fn(), codes: vi.fn(), attrs: vi.fn(), start: vi.fn(), track: vi.fn(), toast: vi.fn() }));
vi.mock("@/lib/shopify", () => ({
  addLineToShopifyCart: mocks.add,
  createShopifyCart: mocks.create,
  applyCartDiscountCodes: mocks.codes,
  fetchShopifyCart: vi.fn(),
  formatCheckoutUrl: (url: string) => url,
  removeLineFromShopifyCart: vi.fn(),
  updateShopifyCartLine: mocks.update,
  updateCartTrackingAttributes: mocks.attrs,
}));
vi.mock("@/lib/fastrr", () => ({ isFastrrEnabled: () => true, primeFastrr: vi.fn(), startFastrrCheckout: mocks.start }));
vi.mock("@/lib/pixel", () => ({ productParams: (p: unknown) => p, shopifyNumericId: (id: string) => id, trackPixel: mocks.track }));
vi.mock("@/lib/clarity", () => ({ setClarityTag: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: mocks.toast } }));

const hoops = { id: "woven-gold-hoops", variantId: "v-hoops", name: "Woven Gold Hoops", price: 1299, priceLabel: "₹1,299", currencyCode: "INR", image: "h.webp" };
const prism = { id: "prism-riviere-bracelet", variantId: "v-prism", name: "Prism Rivière Bracelet", price: 1499, priceLabel: "₹1,499", currencyCode: "INR", image: "p.webp" };
const bag = (items: object[]) =>
  localStorage.setItem("naira-shopify-cart", JSON.stringify({ cartId: "bag-cart", checkoutUrl: "https://example.com/bag", items }));
const handedOff = () => mocks.start.mock.calls[0][0].map((l: { variantId: string; quantity: number }) => [l.variantId, l.quantity]);
const initiated = () => mocks.track.mock.calls.find(([name]) => name === "InitiateCheckout")?.[1];

const charms = { id: "slim-pave-huggies", variantId: "v-huggies", name: "Slim Pave Huggies", price: 999, priceLabel: "₹999", currencyCode: "INR", image: "s.webp" };
const shop = () => renderHook(() => useCart(), { wrapper: CartProvider }).result;

describe("Buy Now checks out the whole bag", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    mocks.start.mockResolvedValue(true);
    mocks.codes.mockResolvedValue({ applied: true });
    mocks.add.mockResolvedValue({ success: true, lineId: "l-prism", quantity: 1, checkoutUrl: "https://example.com/bag" });
    mocks.update.mockResolvedValue({ success: true });
  });

  it("puts the piece with what is in the bag, on the bag's own cart, with the offer two pieces earn", async () => {
    bag([{ ...hoops, quantity: 1, lineId: "l-hoops" }]);
    const result = shop();
    await act(async () => { await result.current.buyNow(prism); });
    expect(handedOff()).toEqual([["v-hoops", 1], ["v-prism", 1]]);
    expect(mocks.start.mock.calls[0][1]).toMatchObject({ couponCode: THE_OFFER.code });
    expect(mocks.start.mock.calls[0][1].fallbackUrl).toContain("https://example.com/bag");
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.codes).toHaveBeenCalledWith("bag-cart", [THE_OFFER.code]);
    expect(mocks.attrs).toHaveBeenCalledWith("bag-cart");
    // Of ₹1,299 and ₹1,499 the first is free.
    expect(initiated()).toMatchObject({ value: 1499, num_items: 2, content_ids: ["v-hoops", "v-prism"] });
    expect(result.current.items.map((i) => i.id)).toEqual(["woven-gold-hoops", "prism-riviere-bracelet"]);
  });

  it("gives a third piece the offer as well", async () => {
    bag([{ ...hoops, quantity: 1, lineId: "l-hoops" }, { ...charms, quantity: 1, lineId: "l-huggies" }]);
    const result = shop();
    await act(async () => { await result.current.buyNow(prism); });
    expect(handedOff()).toEqual([["v-hoops", 1], ["v-huggies", 1], ["v-prism", 1]]);
    expect(mocks.start.mock.calls[0][1].couponCode).toBe(THE_OFFER.code);
    // Of three the cheapest is free, the ₹999.
    expect(initiated()).toMatchObject({ value: 1299 + 1499, num_items: 3 });
  });

  it("adds nothing when the piece is in the bag already", async () => {
    bag([{ ...hoops, quantity: 1, lineId: "l-hoops" }, { ...prism, quantity: 1, lineId: "l-prism" }]);
    const result = shop();
    await act(async () => { await result.current.buyNow(prism); });
    expect(mocks.add).not.toHaveBeenCalled();
    expect(handedOff()).toEqual([["v-hoops", 1], ["v-prism", 1]]);
  });

  it("hands over what the bag's own Checkout does, to the rupee", async () => {
    const full = [{ ...hoops, quantity: 2, lineId: "l-hoops" }, { ...prism, quantity: 1, lineId: "l-prism" }];
    bag(full);
    const one = shop();
    await act(async () => { await one.current.buyNow(prism); });
    const [bought, said] = [mocks.start.mock.calls[0], initiated()];
    mocks.start.mockClear();
    mocks.track.mockClear();
    bag(full);
    const two = shop();
    await act(async () => { two.current.checkout(); });
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledTimes(1));
    expect(bought).toEqual(mocks.start.mock.calls[0]);
    expect(said).toEqual(initiated());
  });

  it("starts the bag with the piece when it is empty, at its own price", async () => {
    mocks.create.mockResolvedValueOnce({ cartId: "bag-cart", checkoutUrl: "https://example.com/bag", lineId: "l-prism", quantity: 1 });
    const result = shop();
    await act(async () => { await result.current.buyNow(prism); });
    expect(mocks.create).toHaveBeenCalledTimes(1);
    expect(handedOff()).toEqual([["v-prism", 1]]);
    expect(mocks.start.mock.calls[0][1]).toEqual({ couponCode: null, fallbackUrl: "https://example.com/bag" });
    expect(initiated()).toMatchObject({ value: 1499, num_items: 1 });
    expect(result.current.items.map((i) => i.id)).toEqual(["prism-riviere-bracelet"]);
  });

  it("does not open checkout without the piece when Shopify will not take it", async () => {
    bag([{ ...hoops, quantity: 1, lineId: "l-hoops" }]);
    mocks.add.mockResolvedValue({ success: false });
    const result = shop();
    await act(async () => { await result.current.buyNow(prism); });
    expect(mocks.start).not.toHaveBeenCalled();
    expect(mocks.toast).toHaveBeenCalled();
  });
});
