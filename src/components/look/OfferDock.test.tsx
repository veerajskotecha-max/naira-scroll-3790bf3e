import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

/*
  PREVIEW ONLY (look "c", lib/look.ts): the offer dock at the foot of the shop.
  Whatever the bag holds it says two things on two lines over the bag's total,
  so the bar keeps one height, and its numbers are the bag's own.
*/
const bag = { totalItems: 0, subtotal: 0, isDrawerOpen: false, setDrawerOpen: vi.fn() };
vi.mock("@/contexts/CartContext", () => ({ useCart: () => bag }));
vi.mock("@/lib/showMotion", () => ({ sparkle: vi.fn() }));

import OfferDock from "./OfferDock";

afterEach(cleanup);

const dock = (totalItems: number, subtotal: number) => {
  Object.assign(bag, { totalItems, subtotal });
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
  it("counts the bag and names the step to come when nothing is earned yet", () => {
    const said = dock(1, 999);
    expect(said.first).toBe("1 piece in your bag");
    expect(said.second).toBe("A second piece takes 10% off");
    expect(said.sub).toBe("Bag ₹999 · Free chain on ₹4,000+");
    expect(said.steps).toEqual([false, false, false]);
  });

  it("says what two pieces have earned, then what a third would", () => {
    const said = dock(2, 1998);
    expect(said.first).toBe("10% off your bag");
    expect(said.second).toBe("A third piece makes it 20%");
    expect(said.sub).toBe("Bag ₹1,798 · Free chain on ₹4,000+");
    expect(said.steps).toEqual([true, false, false]);
    expect(said.fill).toBeCloseTo(1 / 6, 5);
  });

  it("names the gap to the free chain in rupees once the best price is earned, from the bag's total after discounts", () => {
    const said = dock(3, 2997);
    expect(said.first).toBe("20% off your bag, the best price");
    expect(said.second).toBe("₹1,602 more for the free chain");
    expect(said.sub).toBe("Bag ₹2,398 after discounts");
    expect(2398 + 1602).toBe(4000);
  });

  it("runs the line on from the last piece step toward the gift as the total nears it, never onto it", () => {
    const near = dock(3, 2997);
    expect(near.fill).toBeCloseTo(0.5 + (1 / 3) * (2398 / 4000), 5);
    cleanup();
    const nearer = dock(4, 4996);
    expect(nearer.sub).toBe("Bag ₹3,997 after discounts");
    expect(nearer.second).toBe("₹3 more for the free chain");
    expect(nearer.fill).toBeGreaterThan(near.fill);
    expect(nearer.fill).toBeLessThan(5 / 6);
    expect(nearer.steps).toEqual([true, true, false]);
  });

  it("says the chain is earned, and fills the line", () => {
    const said = dock(3, 5100);
    expect(said.first).toBe("20% off your bag, the best price");
    expect(said.second).toBe("Free chain earned");
    expect(said.sub).toBe("Bag ₹4,080 after discounts");
    expect(said.steps).toEqual([true, true, true]);
    expect(said.fill).toBe(1);
  });

  it("keeps the chain beside the bag's total when one costly piece earns it before any piece step", () => {
    const said = dock(1, 4500);
    expect(said.first).toBe("1 piece in your bag");
    expect(said.second).toBe("A second piece takes 10% off");
    expect(said.sub).toBe("Bag ₹4,500 · Free chain earned");
    expect(said.steps).toEqual([false, false, true]);
  });

  it("stays shut, and out of the way of a keyboard, while the bag is empty or open", () => {
    Object.assign(bag, { totalItems: 0, subtotal: 0 });
    const empty = render(<OfferDock />);
    expect(empty.container.querySelector(".sp-dock")?.hasAttribute("data-open")).toBe(false);
    expect(empty.container.querySelector(".sp-dock__open")?.getAttribute("tabindex")).toBe("-1");
    cleanup();
    Object.assign(bag, { totalItems: 2, subtotal: 1998, isDrawerOpen: true });
    const covered = render(<OfferDock />);
    expect(covered.container.querySelector(".sp-dock")?.hasAttribute("data-open")).toBe(false);
    Object.assign(bag, { isDrawerOpen: false });
  });
});
