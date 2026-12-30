import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { OFFER_OPEN_LINE } from "@/components/pdp/renew";
import type { StackMark } from "@/lib/showBag";
import { OFFER_WORDS } from "@/lib/theOffer";
import { TONES } from "@/lib/tone";

/* Look "c", "Showpiece" (lib/look.ts): the offer on a piece's page, as the
   bag's own row of stones with no box round it. The cart is a stand-in. */
const cart = vi.hoisted(() => ({ state: { items: [] as unknown[], totalItems: 0, subtotal: 0 }, setDrawerOpen: vi.fn() }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ ...cart.state, setDrawerOpen: cart.setDrawerOpen }) }));

import ShowOffer from "./ShowOffer";

const violet: StackMark = { kind: "stone", fill: TONES.violet.fill, tone: TONES.violet };
const hoops = {
  handle: "woven-gold-hoops", name: "Woven Gold Hoops", category: "Earrings", sku: "", number: "1", price: 1049, priceLabel: "₹1,049",
  variantId: "gid://shopify/ProductVariant/1", availableForSale: true, image: "", blurb: "", materials: "", tags: ["18k Gold Tone Plated"],
} as JewelPiece;
const bag = (items: Array<{ id: string; name: string; price: number; quantity: number }>) => {
  cart.state = { items, totalItems: items.reduce((n, i) => n + i.quantity, 0), subtotal: items.reduce((n, i) => n + i.price * i.quantity, 0) };
};
const show = (props: Partial<Parameters<typeof ShowOffer>[0]> = {}) =>
  render(<ShowOffer handle="baguette-eternity-band" mark={violet} price={899} catalogue={[hoops]} {...props} />);
const settings = () => [...document.querySelectorAll("[data-setting]")].map((el) => el.getAttribute("data-state"));
const sentence = () => document.querySelector(".sp-offer__line")?.textContent;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  bag([]);
});
afterEach(cleanup);

describe("the offer on a piece's page", () => {
  it("an empty bag: this piece waits in the first setting, under the offer's own name", () => {
    show();
    const section = document.querySelector("section.sp-offer") as HTMLElement;
    expect(section.querySelector(".sp-offer__head .nc-label")?.textContent).toBe(OFFER_WORDS.name);
    expect(section.hasAttribute("data-offer-ladder")).toBe(true);
    expect(section.getAttribute("data-state")).toBe("0");
    expect(section.querySelector('[data-stack="page"]')).not.toBeNull();
    expect(settings()).toEqual(["wait", "open"]);
    expect(sentence()).toBe(OFFER_OPEN_LINE);
    expect(section.querySelector("button")).toBeNull();
  });

  it("a bag with a piece: it is set in its own colour, this piece waits next, and the bag is one tap away", () => {
    bag([{ id: "woven-gold-hoops", name: "Woven Gold Hoops", price: 1049, quantity: 1 }]);
    show();
    expect(settings()).toEqual(["set", "wait"]);
    expect(document.querySelector('[data-setting][data-state="set"] .gm')?.getAttribute("data-kind")).toBe("metal");
    expect(sentence()).toBe("Mix any pieces. No code needed.");
    fireEvent.click(document.querySelector(".sp-offer__head button") as HTMLElement);
    expect(cart.setDrawerOpen).toHaveBeenCalledWith(true);
  });

  it("this piece, already in the bag, is set once and does not wait again", () => {
    bag([{ id: "baguette-eternity-band", name: "Baguette Eternity Band", price: 899, quantity: 1 }]);
    show();
    expect(settings()).toEqual(["set", "open"]);
  });

  it("a pre-order choice: the row steps back and says why", () => {
    bag([{ id: "woven-gold-hoops", name: "Woven Gold Hoops", price: 1049, quantity: 1 }]);
    show({ preorder: true });
    expect(settings()).toEqual(["open", "open"]);
    expect(sentence()).toBe("This offer is for in-stock pieces, not pre-orders.");
    expect(document.querySelector(".sp-offer__head button")).toBeNull();
  });

  it("the sentence is always in the page, for a screen reader to hear it change", () => {
    show();
    expect(document.querySelector(".sp-offer__line")?.getAttribute("aria-live")).toBe("polite");
  });

  it("shows nothing for a piece without a price", () => {
    show({ price: 0 });
    expect(document.querySelector(".sp-offer")).toBeNull();
  });
});
