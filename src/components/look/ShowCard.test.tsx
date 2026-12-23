import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

/*
  Look "c", "Showpiece" (lib/look.ts): the new card keeps every rule the
  shop's card was given (see JewelCard.look.test.tsx), and adds its own: one
  card for a piece in several colours, an Add that stays in the grid where the
  offer bar answers it, and photographs that are asked for only once a shopper
  swipes.
*/
const addItem = vi.fn();
const setDrawerOpen = vi.fn();
const toggleItem = vi.fn();
vi.mock("@/contexts/CartContext", () => ({
  useCart: () => ({ addItem, setDrawerOpen, isLoading: false }),
}));
vi.mock("@/contexts/WishlistContext", () => ({
  useWishlist: () => ({ toggleItem, isWishlisted: () => false }),
}));
vi.mock("@/pageCode", () => ({ preloadRouteFor: vi.fn(() => Promise.resolve()) }));

import ShowCard from "./ShowCard";
import type { JewelPiece } from "@/data/jewellery";

afterEach(() => {
  cleanup();
  addItem.mockReset();
  setDrawerOpen.mockClear();
});

const shop = (file: string) => `https://cdn.shopify.com/s/files/1/0680/files/${file}?v=1`;
const hoops = {
  handle: "woven-gold-hoops",
  name: "Woven Gold Hoops",
  price: 1049,
  priceLabel: "₹1,049",
  compareAtPrice: 1749,
  compareAtLabel: "₹1,749",
  image: shop("hoops_1.jpg"),
  gallery: [shop("hoops_1.jpg"), shop("hoops_2_worn.jpg"), shop("hoops_3_detail.jpg"), shop("hoops_4_side.jpg"), shop("woven-gold-hoops-size-guide.jpg"), shop("naira-packaging.jpg")],
  category: "Earrings",
  tags: ["18k Gold Tone Plated"],
  variantId: "gid://shopify/ProductVariant/1",
  availableForSale: true,
} as unknown as JewelPiece;

const ring = { ...hoops, handle: "star-point-band", name: "Star Point Band", category: "Rings" } as unknown as JewelPiece;

const way = (value: string, price: number, availableForSale = true) => ({
  id: `gid://shopify/ProductVariant/${value}`,
  title: value,
  availableForSale,
  price,
  compareAtPrice: 1999,
  options: { Stone: value },
  image: shop(`huggies-${value.toLowerCase()}.jpg`),
});
const huggies = {
  ...hoops,
  handle: "baguette-huggies",
  name: "Baguette Huggies",
  price: 1199,
  priceLabel: "₹1,199",
  image: shop("huggies-ruby.jpg"),
  gallery: [shop("huggies-ruby.jpg"), shop("huggies-crystal.jpg"), shop("huggies-emerald.jpg")],
  options: [{ name: "Stone", values: ["Ruby", "Crystal", "Emerald"] }],
  variants: [way("Ruby", 1199, false), way("Crystal", 1199), way("Emerald", 1299)],
} as unknown as JewelPiece;

/* `bar`: the offer bar the shop pages keep at their foot (look/OfferDock). */
const show = (piece: JewelPiece, props: Partial<Parameters<typeof ShowCard>[0]> = {}, bar = false) =>
  render(
    <MemoryRouter>
      <ShowCard piece={piece} index={0} {...props} />
      {bar && <div data-offer-dock="" />}
    </MemoryRouter>,
  );
const hrefs = (container: HTMLElement) => [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));

describe("ShowCard, look c", () => {
  it("puts no interactive element inside a link", () => {
    const { container } = show(hoops);
    expect(container.querySelectorAll("a button")).toHaveLength(0);
    expect(container.querySelectorAll("a a")).toHaveLength(0);
  });

  it("keeps the photograph a link the scroll keeper can find, and the heart outside it", () => {
    const { container } = show(hoops);
    const link = container.querySelector('a[aria-label^="View "]');
    expect(link?.getAttribute("href")).toBe("/jewellery/woven-gold-hoops");
    expect(link?.getAttribute("aria-label")).toBe("View Woven Gold Hoops");
    expect(screen.getByLabelText(/wishlist/i).closest("a")).toBeNull();
  });

  it("adds a piece that needs no choice in one tap, and leaves the bag closed over the shop", async () => {
    addItem.mockResolvedValue("https://example.test/checkout");
    show(hoops, {}, true);
    fireEvent.click(screen.getByRole("button", { name: "Add Woven Gold Hoops to bag" }));
    expect(addItem).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("ADDED")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Woven Gold Hoops is in your bag. Add another" })).toBeInTheDocument();
    expect(setDrawerOpen).not.toHaveBeenCalled();
  });

  /* Home, Gifting and the edits have no offer bar: with the bag left closed an
     Add there only changed the number in the header, and nothing on the page
     led on to the bag. */
  it("opens the bag at the tap on a page without the offer bar", async () => {
    addItem.mockResolvedValue("https://example.test/checkout");
    show(hoops);
    fireEvent.click(screen.getByRole("button", { name: "Add Woven Gold Hoops to bag" }));
    expect(setDrawerOpen).toHaveBeenCalledTimes(1);
    expect(setDrawerOpen).toHaveBeenCalledWith(true);
    expect(await screen.findByText("ADDED")).toBeInTheDocument();
  });

  it("does not say Added when the bag could not take the piece", async () => {
    addItem.mockResolvedValue(null);
    show(hoops);
    fireEvent.click(screen.getByRole("button", { name: "Add Woven Gold Hoops to bag" }));
    expect(await screen.findByRole("button", { name: "Add Woven Gold Hoops to bag" })).toBeEnabled();
    expect(screen.queryByText("ADDED")).toBeNull();
  });

  it("sends a ring to its page for a size, never into the bag unsized", () => {
    show(ring);
    expect(screen.getByRole("link", { name: "Choose a size for Star Point Band" }).getAttribute("href")).toBe("/jewellery/star-point-band");
    expect(screen.queryByRole("button", { name: /to bag/i })).toBeNull();
  });

  it("offers no way to add a sold-out piece", () => {
    show({ ...hoops, availableForSale: false } as JewelPiece);
    expect(screen.getAllByText("SOLD OUT")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /bag/i })).toBeNull();
  });

  it("says the saving once, from the shop's own prices, and marks a best seller once", () => {
    show(hoops, { bestseller: true });
    expect(screen.getByText("₹1,049")).toBeInTheDocument();
    expect(screen.getByText("₹1,749")).toBeInTheDocument();
    expect(screen.getAllByText("40% off")).toHaveLength(1);
    expect(screen.getAllByText("BESTSELLER")).toHaveLength(1);
  });

  it("gives every control a 44px target", () => {
    for (const piece of [hoops, huggies]) {
      const { container, unmount } = show(piece);
      for (const control of container.querySelectorAll("button")) expect(control.className).toMatch(/\bh-11\b/);
      unmount();
    }
  });

  it("takes the piece's own colour", () => {
    const { container } = show(hoops);
    expect(container.querySelector(".sp-card")?.getAttribute("data-tone")).toBe("gold");
  });

  describe("a piece in several colours", () => {
    it("is one card, opened on the first colour that can be bought", () => {
      const { container } = show(huggies);
      const gems = screen.getAllByRole("button", { name: /^Baguette Huggies in / });
      expect(gems.map((gem) => gem.getAttribute("aria-label"))).toEqual(["Baguette Huggies in Red", "Baguette Huggies in Clear", "Baguette Huggies in Green"]);
      expect(gems.map((gem) => gem.getAttribute("aria-pressed"))).toEqual(["false", "true", "false"]);
      expect(hrefs(container)).toContain("/jewellery/baguette-huggies?colour=crystal");
      expect(screen.queryByText("SOLD OUT")).toBeNull();
    });

    it("names a colour by its colour, the word the colour row uses, never the stone a listing is named after", () => {
      const { container } = show(huggies);
      expect(container.querySelector(".sp-gemname")?.textContent).toBe("Clear");
      expect(container.textContent).not.toMatch(/Ruby|Crystal|Emerald/);
      expect(container.innerHTML).not.toMatch(/in (Ruby|Crystal|Emerald)/);
    });

    it("keeps a listing's own words where two of its colours would share one", () => {
      const two = { ...huggies, options: [{ name: "Stone", values: ["Amethyst", "Light Amethyst", "Emerald"] }], variants: [way("Amethyst", 1199), way("Light Amethyst", 1199), way("Emerald", 1299)] } as unknown as JewelPiece;
      show(two);
      const gems = screen.getAllByRole("button", { name: /^Baguette Huggies in / });
      expect(gems.map((gem) => gem.getAttribute("aria-label"))).toEqual(["Baguette Huggies in Amethyst", "Baguette Huggies in Light Amethyst", "Baguette Huggies in Green"]);
    });

    it("shows four marks of a piece in more colours, the one on show among them, and says how many more", () => {
      const names = ["Emerald", "Sapphire", "Blush", "Amethyst", "Noir", "Ruby", "Crystal"];
      const many = { ...huggies, options: [{ name: "Stone", values: names }], variants: names.map((name) => way(name, 1199)) } as unknown as JewelPiece;
      const { container, unmount } = show(many);
      expect(container.querySelectorAll(".sp-gem")).toHaveLength(4);
      expect(screen.getByRole("link", { name: "Baguette Huggies: 3 more colours" }).textContent).toBe("+3");
      expect(container.querySelector(".sp-gemname")).toBeNull();
      unmount();
      // Shopping by a colour that is not among the first four still shows it, chosen.
      show(many, { prefer: "red" });
      const gems = screen.getAllByRole("button", { name: /^Baguette Huggies in / });
      expect(gems).toHaveLength(4);
      expect(gems[3].getAttribute("aria-label")).toBe("Baguette Huggies in Red");
      expect(gems[3].getAttribute("aria-pressed")).toBe("true");
    });

    it("draws a metal in the look's one colour for it, and a stone in its listing's own shade", () => {
      const metals = { ...huggies, options: [{ name: "Colour", values: ["Gold", "Silver"] }], variants: [{ ...way("Gold", 1199), options: { Colour: "Gold" } }, { ...way("Silver", 1199), options: { Colour: "Silver" } }] } as unknown as JewelPiece;
      const { container, unmount } = show(metals);
      const fills = [...container.querySelectorAll<HTMLElement>(".gm")].map((mark) => [mark.dataset.kind, mark.style.getPropertyValue("--g")]);
      expect(fills).toEqual([["metal", "#C99A4C"], ["metal", "#BFC5CC"]]);
      unmount();
      const stones = show(huggies);
      expect([...stones.container.querySelectorAll<HTMLElement>(".gm")].map((mark) => [mark.dataset.kind, mark.style.getPropertyValue("--g")])).toEqual([["stone", "#9b1b30"], ["stone", "#DDE7EC"], ["stone", "#1f7a4d"]]);
    });

    it("changes its photograph, its price, its link and what Add takes at a tap on a gem", async () => {
      addItem.mockResolvedValue("https://example.test/checkout");
      const { container } = show(huggies);
      fireEvent.click(screen.getByRole("button", { name: "Baguette Huggies in Green" }));
      expect(screen.getByText("₹1,299")).toBeInTheDocument();
      expect(hrefs(container)).toContain("/jewellery/baguette-huggies?colour=emerald");
      expect(container.querySelector(".sp-card")?.getAttribute("data-tone")).toBe("green");
      expect(container.querySelector("img[alt='Baguette Huggies in Green']")?.getAttribute("src")).toContain("huggies-emerald.jpg");
      fireEvent.click(screen.getByRole("button", { name: "Add Baguette Huggies in Green to bag" }));
      expect(JSON.stringify(addItem.mock.calls[0][0])).toContain("gid://shopify/ProductVariant/Emerald");
      await screen.findByText("ADDED");
    });

    it("opens on the colour being shopped", () => {
      const { container } = show(huggies, { prefer: "green" });
      expect(screen.getByRole("button", { name: "Baguette Huggies in Green" }).getAttribute("aria-pressed")).toBe("true");
      expect(hrefs(container)).toContain("/jewellery/baguette-huggies?colour=emerald");
    });

    it("says a sold-out colour is sold out, and offers no Add for it", () => {
      show(huggies);
      fireEvent.click(screen.getByRole("button", { name: "Baguette Huggies in Red" }));
      expect(screen.getAllByText("SOLD OUT")).toHaveLength(1);
      expect(screen.queryByRole("button", { name: /to bag/i })).toBeNull();
    });

    it("changes its photograph by its gems, not by a swipe", () => {
      const { container } = show(huggies);
      expect(container.querySelector(".sp-strip")).toBeNull();
      expect(container.querySelectorAll(".sp-line i")).toHaveLength(0);
    });
  });

  describe("a piece in one colour", () => {
    it("can be swiped to its next two photographs, never the size guide or the gift box", () => {
      const { container } = show(hoops);
      expect(container.querySelectorAll(".sp-line i")).toHaveLength(3);
      // Nothing more than today is downloaded until a shopper swipes.
      expect(container.querySelectorAll("img")).toHaveLength(1);
      fireEvent.scroll(container.querySelector(".sp-strip")!);
      const photos = [...container.querySelectorAll("img")].map((img) => img.getAttribute("src") ?? "");
      expect(photos).toHaveLength(3);
      expect(photos[1]).toContain("hoops_2_worn.jpg");
      expect(photos[2]).toContain("hoops_3_detail.jpg");
      expect(photos.join(" ")).not.toMatch(/size-guide|packaging/);
    });

    it("keeps a plain line under a piece with one photograph", () => {
      const { container } = show({ ...hoops, gallery: [shop("hoops_1.jpg")] } as JewelPiece);
      expect(container.querySelector(".sp-strip")).toBeNull();
      expect(container.querySelectorAll(".sp-line i")).toHaveLength(0);
    });
  });
});
