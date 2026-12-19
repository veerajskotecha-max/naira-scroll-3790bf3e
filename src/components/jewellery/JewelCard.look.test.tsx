import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

/*
  PREVIEW ONLY (lib/look.ts): the two cards under review keep every rule the
  shop's card was given. /jewellery carries most of the site's rage clicks, so
  a quieter card may not become a vaguer one.
*/
const state = vi.hoisted(() => ({ look: "a" as "a" | "b" }));
const addItem = vi.fn();
const setDrawerOpen = vi.fn();
const toggleItem = vi.fn();
vi.mock("@/lib/look", () => ({ useLook: () => state.look }));
vi.mock("@/contexts/CartContext", () => ({
  useCart: () => ({ addItem, setDrawerOpen, isLoading: false }),
}));
vi.mock("@/contexts/WishlistContext", () => ({
  useWishlist: () => ({ toggleItem, isWishlisted: () => false }),
}));
vi.mock("@/components/jewellery/JewelQuickView", () => ({ default: () => null }));

import JewelCard from "./JewelCard";
import type { JewelPiece } from "@/data/jewellery";

afterEach(() => {
  cleanup();
  addItem.mockClear();
});

const hoops = {
  handle: "woven-gold-hoops",
  name: "Woven Gold Hoops",
  price: 1049,
  priceLabel: "₹1,049",
  compareAtPrice: 1749,
  compareAtLabel: "₹1,749",
  image: "https://cdn.shopify.com/hoops.jpg",
  images: ["https://cdn.shopify.com/hoops.jpg"],
  category: "Earrings",
  variantId: "gid://shopify/ProductVariant/1",
} as unknown as JewelPiece;

const ring = { ...hoops, handle: "star-point-band", name: "Star Point Band", category: "Rings" } as unknown as JewelPiece;

const band = {
  ...hoops,
  handle: "baguette-huggies",
  name: "Baguette Huggies",
  options: [{ name: "Stone", values: ["Ruby", "Emerald"] }],
  colour: { option: "Stone", value: "Emerald" },
} as unknown as JewelPiece;

const show = (piece: JewelPiece, bestseller = false) =>
  render(
    <MemoryRouter>
      <JewelCard piece={piece} index={0} bestseller={bestseller} />
    </MemoryRouter>,
  );

describe.each(["a", "b"] as const)("JewelCard, look %s", (look) => {
  const card = (piece: JewelPiece, bestseller = false) => {
    state.look = look;
    return show(piece, bestseller);
  };

  it("puts no interactive element inside a link", () => {
    const { container } = card(hoops);
    expect(container.querySelectorAll("a button")).toHaveLength(0);
    expect(container.querySelectorAll("a a")).toHaveLength(0);
  });

  it("keeps the photograph a link to the piece and the heart outside it", () => {
    const { container } = card(hoops);
    expect([...container.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toContain("/jewellery/woven-gold-hoops");
    expect(screen.getByLabelText(/wishlist/i).closest("a")).toBeNull();
  });

  it("adds a piece that needs no choice in one tap, and opens the bag", () => {
    card(hoops);
    fireEvent.click(screen.getByRole("button", { name: look === "a" ? "Add Woven Gold Hoops to bag" : "ADD TO BAG" }));
    expect(setDrawerOpen).toHaveBeenCalledWith(true);
    expect(addItem).toHaveBeenCalledTimes(1);
  });

  it("sends a ring to its page for a size, never into the bag unsized", () => {
    card(ring);
    const way = screen.getByRole("link", { name: "Choose a size for Star Point Band" });
    expect(way.getAttribute("href")).toBe("/jewellery/star-point-band");
    expect(screen.queryByRole("button", { name: /to bag/i })).toBeNull();
  });

  it("offers no way to add a sold-out piece", () => {
    card({ ...hoops, availableForSale: false } as JewelPiece);
    // Said once, on the photograph; and nothing left to press that adds it.
    expect(screen.getAllByText("SOLD OUT")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /bag/i })).toBeNull();
  });

  it("says the saving once, in the price line, from the shop's own prices", () => {
    const { container } = card(hoops);
    expect(screen.getByText("₹1,049")).toBeInTheDocument();
    expect(screen.getByText("₹1,749")).toBeInTheDocument();
    expect(screen.getAllByText("40% off")).toHaveLength(1);
    expect(container.textContent).not.toMatch(/40% OFF/);
  });

  it("gives every control a 44px target", () => {
    const { container } = card(hoops);
    for (const control of container.querySelectorAll("button")) {
      expect(control.className).toMatch(/\bh-11\b|min-h-\[44px\]/);
    }
  });

  it("names the card's own stone beside the stones the piece comes in", () => {
    const { container } = card(band);
    expect(screen.getByText("Emerald")).toBeInTheDocument();
    expect(container.textContent).toContain("Comes in Ruby, Emerald");
    // Squares of colour, not controls: each colour has its own card.
    expect(container.querySelectorAll("[aria-hidden='true'][style*='background']")).toHaveLength(2);
  });

  it("marks a best seller once, on the photograph", () => {
    card(hoops, true);
    expect(screen.getAllByText("BESTSELLER")).toHaveLength(1);
  });
});
