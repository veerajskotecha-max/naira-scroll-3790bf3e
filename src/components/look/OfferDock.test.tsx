import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

/*
  Look "c", "Showpiece" (lib/look.ts): the offer dock at the foot of the shop.
  Whatever the bag holds it says two things on two lines over the bag's total,
  so the bar keeps one height, and its numbers are the bag's own.
*/
const bag = { items: [] as Array<{ price: number; quantity: number }>, totalItems: 0, subtotal: 0, isDrawerOpen: false, setDrawerOpen: vi.fn() };
vi.mock("@/contexts/CartContext", () => ({ useCart: () => bag }));

import OfferDock from "./OfferDock";
import { OFFER_WORDS } from "@/lib/theOffer";

afterEach(cleanup);

/* The bag with one piece in it at each of these prices. */
const inBag = (...prices: number[]) =>
  Object.assign(bag, { items: prices.map((price) => ({ price, quantity: 1 })), totalItems: prices.length, subtotal: prices.reduce((sum, price) => sum + price, 0) });

const dock = (...prices: number[]) => {
  inBag(...prices);
  const { container } = render(<OfferDock />);
  const head = container.querySelector(".sp-dock__head")!;
  const second = head.querySelector(":scope > span")!;
  return {
    first: head.firstChild?.textContent,
    second: second.textContent,
    sub: container.querySelector(".sp-dock__sub")!.textContent,
    fill: Number(container.querySelector<HTMLElement>(".sp-dock__track")!.style.getPropertyValue("--p")),
    steps: [...container.querySelectorAll(".sp-dock__track > i")].map((step) => step.hasAttribute("data-reached")),
  };
};

describe("OfferDock, look c", () => {
  it("counts the bag and says what a second piece does while the offer is ahead", () => {
    const said = dock(999);
    expect(said.first).toBe("1 piece in your bag");
    /* "Add one more: the lower-priced one is free". */
    expect(said.second).toBe(OFFER_WORDS.odd);
    expect(said.sub).toBe("Bag ₹999");
    expect(said.steps).toEqual([false]);
    expect(said.fill).toBe(1 / 4);
  });

  /* One of every two is free, those that cost least: of two and of three here
     the ₹999 one, of four and of five the ₹1,299 one as well. With two or four
     the next one is paid for, and one more after it is free ("Buy 1 more, get 1
     more free"); with three or five the next one brings a free one itself. */
  it("says what the bag has, and what the next piece brings, over the bag's own total", () => {
    for (const [prices, first, second, total] of [
      [[1499, 999], "1 piece free in your bag", OFFER_WORDS.even, "₹1,499"],
      [[2399, 1499, 999], "1 piece free in your bag", OFFER_WORDS.odd, "₹3,898"],
      [[2399, 1499, 1299, 999], "2 pieces free in your bag", OFFER_WORDS.even, "₹3,898"],
      [[2399, 1799, 1499, 1299, 999], "2 pieces free in your bag", OFFER_WORDS.odd, "₹5,697"],
    ] as const) {
      const said = dock(...prices);
      expect(said.first).toBe(first);
      expect(said.second).toBe(second);
      expect(said.sub).toBe(`Bag ${total} after discounts`);
      expect(said.steps).toEqual([true]);
      expect(said.fill).toBe(1);
      cleanup();
    }
  });

  /* One piece alone is paid for in full. The free chain, from ₹5,000, takes
     nothing off it either, and the dock has no word for it. */
  it("takes nothing off one piece, whatever it costs and whatever code was kept from an ended offer", () => {
    localStorage.setItem("naira-promo-code", "NAIRA10");
    const said = dock(4999);
    expect(said.sub).toBe("Bag ₹4,999");
    expect(said.first).toBe("1 piece in your bag");
    localStorage.clear();
  });

  it("stays shut, and out of the way of a keyboard, while the bag is empty or open", () => {
    inBag();
    const empty = render(<OfferDock />);
    expect(empty.container.querySelector(".sp-dock")?.hasAttribute("data-open")).toBe(false);
    expect(empty.container.querySelector(".sp-dock__open")?.getAttribute("tabindex")).toBe("-1");
    cleanup();
    inBag(999, 999);
    Object.assign(bag, { isDrawerOpen: true });
    const covered = render(<OfferDock />);
    expect(covered.container.querySelector(".sp-dock")?.hasAttribute("data-open")).toBe(false);
    Object.assign(bag, { isDrawerOpen: false });
  });
});
