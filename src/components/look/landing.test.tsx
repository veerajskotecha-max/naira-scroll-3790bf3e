import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";

/*
  The page a shopper lands on is pre-built, and the app draws the same page
  again in its place a second or two later (lib/showMotion). Nothing on it may
  leave the screen at that moment and come back: what the page came with is
  simply there, and movement begins with what the shopper does.
*/
vi.hoisted(() => {
  document.body.innerHTML = '<div id="root"><p>the pre-built page</p></div>';
});
class Watcher {
  static last: Watcher;
  watched = new Set<Element>();
  constructor(readonly tell: (entries: unknown[]) => void) {
    Watcher.last = this;
  }
  observe(el: Element) {
    this.watched.add(el);
  }
  unobserve(el: Element) {
    this.watched.delete(el);
  }
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", Watcher);
/** The browser saying where a card is: how far down the screen its top edge stands. */
const standsAt = (card: Element, top: number) => act(() => Watcher.last.tell([{ target: card, isIntersecting: top > -300 && top < window.innerHeight, boundingClientRect: { top } }]));

vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ addItem: vi.fn(), setDrawerOpen: vi.fn(), isLoading: false }) }));
vi.mock("@/contexts/WishlistContext", () => ({ useWishlist: () => ({ toggleItem: vi.fn(), isWishlisted: () => false }) }));
vi.mock("@/pageCode", () => ({ preloadRouteFor: vi.fn(() => Promise.resolve()) }));

import { endLandingAtFirstPress, isLanding } from "@/lib/showMotion";
import ShowCard from "./ShowCard";
import ToneRail from "./ToneRail";

const hoops = {
  handle: "woven-gold-hoops",
  name: "Woven Gold Hoops",
  price: 1049,
  priceLabel: "₹1,049",
  image: "https://cdn.shopify.com/s/files/1/0680/files/hoops_1.jpg?v=1",
  category: "Earrings",
  tags: ["18k Gold Tone Plated"],
  variantId: "gid://shopify/ProductVariant/1",
  availableForSale: true,
} as unknown as JewelPiece;
const card = (index = 0) =>
  render(
    <MemoryRouter>
      <ShowCard piece={hoops} index={index} />
    </MemoryRouter>,
  ).container.querySelector("article") as HTMLElement;
const isStill = (el: Element | null) => el?.hasAttribute("data-still");

afterEach(cleanup);

/* In this order: the press in the last test ends the landing for good. */
describe("the page a shopper lands on", () => {
  it("has its cards there from the first drawing; only those below the screen wait to be reached", () => {
    expect(isLanding()).toBe(true);
    const first = card();
    expect(first.hasAttribute("data-seen")).toBe(true);
    expect(isStill(first.querySelector(".sp-price"))).toBe(true);
    standsAt(first, 320);
    expect(first.hasAttribute("data-seen")).toBe(true);
    expect(Watcher.last.watched.has(first)).toBe(false);

    const below = card(6);
    expect(below.hasAttribute("data-seen")).toBe(true);
    standsAt(below, window.innerHeight + 200);
    expect(below.hasAttribute("data-seen")).toBe(false);
    standsAt(below, window.innerHeight - 90);
    expect(below.hasAttribute("data-seen")).toBe(true);
    /* It arrives once: scrolling past it and back changes nothing. */
    expect(Watcher.last.watched.has(below)).toBe(false);
  });

  it("never takes away a card the shopper has already scrolled past", () => {
    const above = card();
    standsAt(above, -900);
    expect(above.hasAttribute("data-seen")).toBe(true);
  });

  it("has its row of colours there too", () => {
    const { container } = render(<ToneRail pieces={[hoops]} value={null} onChange={() => {}} counted={false} />);
    expect(isStill(container.querySelector(".sp-rail"))).toBe(true);
  });

  it("starts to move with the shopper's first press, and what stood still before it stays so", () => {
    const stop = endLandingAtFirstPress();
    const before = card();
    expect(isLanding()).toBe(true);
    fireEvent.click(document.body);
    expect(isLanding()).toBe(false);
    expect(isStill(before.querySelector(".sp-price"))).toBe(true);

    const after = card();
    expect(after.hasAttribute("data-seen")).toBe(false);
    expect(isStill(after.querySelector(".sp-price"))).toBe(false);
    standsAt(after, 320);
    expect(after.hasAttribute("data-seen")).toBe(true);
    stop();
  });
});
