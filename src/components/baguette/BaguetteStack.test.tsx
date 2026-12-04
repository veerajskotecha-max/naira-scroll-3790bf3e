import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baguetteBraceletSnapshot } from "@/data/baguetteBraceletSnapshot";
import { coloursOf, type BaguetteColour } from "@/lib/baguetteBracelet";
import { cartLineFor } from "@/lib/variants";
import BaguetteStack from "./BaguetteStack";

/*
  "Stack the colours" prices several colours together through promo.ts and
  adds them with one press. Every figure here is a literal on purpose (as in
  renewParts.test.tsx): a rate that moves in promo.ts and not in Shopify fails
  this file instead of quoting a total the checkout does not charge.
*/
type Line = ReturnType<typeof cartLineFor> & { quantity: number; lineId: string | null };
const cart = vi.hoisted(() => ({
  items: [] as Line[],
  totalItems: 0,
  subtotal: 0,
  isLoading: false,
  setDrawerOpen: vi.fn(),
  addItem: vi.fn<(line: { id: string }) => Promise<string | null>>(async () => "https://checkout"),
}));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => cart }));

const all = () => coloursOf(baguetteBraceletSnapshot);
const handleOf = (colour: string) => all().find((entry) => entry.colour === colour)!.handle;
const inTheBag = (...colours: string[]) => {
  cart.items = all()
    .filter((entry) => colours.includes(entry.colour))
    .map((entry) => ({ ...cartLineFor(entry.piece), quantity: 1, lineId: `line-${entry.handle}` }));
  cart.totalItems = cart.items.length;
  cart.subtotal = cart.items.reduce((sum, line) => sum + line.price, 0);
};

beforeEach(() => {
  cart.items = [];
  cart.totalItems = 0;
  cart.subtotal = 0;
  cart.isLoading = false;
  cart.setDrawerOpen.mockClear();
  cart.addItem.mockReset();
  cart.addItem.mockImplementation(async () => "https://checkout");
  localStorage.clear();
});
afterEach(cleanup);

const stack = (colours: BaguetteColour[] = all(), selected = handleOf("Violet")) => render(<BaguetteStack colours={colours} selected={selected} />);
const tile = (colour: string) => document.querySelector(`[data-stack-colour="${colour.toLowerCase()}"]`) as HTMLLabelElement;
const box = (colour: string) => tile(colour).querySelector("input") as HTMLInputElement;
const total = () => document.querySelector("[data-stack-total]")?.textContent ?? "";
const sum = () => document.querySelector(".rn-bundle__sum")?.textContent ?? "";
const addButton = () => document.querySelector("[data-stack-add]") as HTMLButtonElement;

describe("Stack the colours: the figures", () => {
  it("opens on the colour being looked at and Clear, at two pieces: ₹2,338, saving ₹260", () => {
    stack();
    expect(box("Violet").checked).toBe(true);
    expect(box("Clear").checked).toBe(true);
    expect(total()).toContain("₹2,338");
    expect(total()).toContain("₹2,598");
    expect(sum()).toContain("You save ₹260");
    expect(document.querySelector("[data-stack-label]")?.textContent).toBe("2 pieces · extra 10% off");
    expect(document.querySelector("[data-stack-nudge]")?.textContent).toBe("Tick one more for 20% off all three.");
    expect(addButton().textContent).toBe("Add 2 pieces₹2,338");
  });

  it("is ₹3,118 at three pieces, saving ₹779", () => {
    stack();
    fireEvent.click(box("Navy"));
    expect(total()).toContain("₹3,118");
    expect(sum()).toContain("You save ₹779");
    expect(document.querySelector("[data-stack-label]")?.textContent).toBe("3 pieces · extra 20% off");
    /* Buy 3 is the top step: a fourth earns no more, so nothing nudges for it. */
    expect(document.querySelector("[data-stack-nudge]")).toBeNull();
  });

  it("is ₹4,157 at four pieces, saving ₹1,039", () => {
    stack();
    fireEvent.click(box("Navy"));
    fireEvent.click(box("Noir"));
    expect(total()).toContain("₹4,157");
    expect(sum()).toContain("You save ₹1,039");
    expect(addButton().textContent).toBe("Add 4 pieces₹4,157");
  });

  /* With a piece in the bag the figure is the change to the bag's total: on
     its own, ₹1,039 read as the price of one ₹1,299 bracelet. */
  it("with one ₹1,299 piece already in the bag, one ticked colour adds ₹1,039 to the total", () => {
    inTheBag("Violet");
    stack();
    expect(box("Clear").checked).toBe(true);
    expect([...document.querySelectorAll(".bq-tile input:checked:not(:disabled)")]).toHaveLength(1);
    expect(total().replace(/\s+/g, " ")).toBe("Adds₹1,039to your total");
    expect(document.querySelector("[data-stack-label]")?.textContent).toBe("Extra 10% off your whole bag");
    expect(document.querySelector("[data-stack-nudge]")?.textContent).toBe("Tick one more for 20% off your whole bag.");
    expect(addButton().textContent).toBe("Add 1 piece");
  });
});

describe("Stack the colours: never twice, never what cannot ship", () => {
  /* The product page's bundle once added a piece the bag already held; a
     colour here held in the bag must stay out of every press. */
  it("shows a colour in the bag as 'In your bag', fixed, and never passes it to addItem", async () => {
    inTheBag("Violet");
    stack();
    expect(tile("Violet").textContent).toContain("In your bag");
    expect(box("Violet").disabled).toBe(true);
    expect(box("Violet").checked).toBe(true);
    fireEvent.click(box("Violet"));
    fireEvent.click(box("Navy"));
    await act(async () => void fireEvent.click(addButton()));
    const added = cart.addItem.mock.calls.map(([line]) => line.id);
    /* In the advert's order, Violet left out. */
    expect(added).toEqual([handleOf("Navy"), handleOf("Clear")]);
  });

  it("cannot tick a sold-out colour", async () => {
    const colours = all().map((entry) => (entry.colour === "Clear" ? { ...entry, piece: { ...entry.piece, availableForSale: false } } : entry));
    stack(colours);
    expect(tile("Clear").textContent).toContain("Sold out");
    expect(box("Clear").disabled).toBe(true);
    expect(box("Clear").checked).toBe(false);
    /* Clear sold out, Violet pairs with the first other colour. */
    expect(box("Silver").checked).toBe(true);
    await act(async () => void fireEvent.click(addButton()));
    expect(cart.addItem.mock.calls.map(([line]) => line.id)).toEqual([handleOf("Violet"), handleOf("Silver")]);
  });

  /* A second press while the first was still adding would raise each line to
     two (CartContext adds to an existing line's quantity). */
  it("cannot fire twice while adding", async () => {
    let release = () => {};
    cart.addItem.mockImplementation(() => new Promise<string>((done) => (release = () => done("https://checkout"))));
    stack();
    await act(async () => void fireEvent.click(addButton()));
    expect(addButton().disabled).toBe(true);
    expect(addButton().textContent).toBe("Adding…");
    await act(async () => void fireEvent.click(addButton()));
    expect(cart.addItem).toHaveBeenCalledTimes(1);
    await act(async () => release());
    await act(async () => release());
    expect(cart.addItem.mock.calls.map(([line]) => line.id)).toEqual([handleOf("Violet"), handleOf("Clear")]);
    expect(addButton().disabled).toBe(false);
  });

  it("is disabled while the bag is busy, and with nothing ticked", () => {
    cart.isLoading = true;
    stack();
    expect(addButton().disabled).toBe(true);
    cleanup();
    cart.isLoading = false;
    stack();
    fireEvent.click(box("Violet"));
    fireEvent.click(box("Clear"));
    expect(addButton().disabled).toBe(true);
    expect(sum()).toContain("Tick the colours you want.");
  });

  it("follows the colour chosen above until a tile is ticked by hand", () => {
    const { rerender } = stack();
    rerender(<BaguetteStack colours={all()} selected={handleOf("Navy")} />);
    expect(box("Navy").checked).toBe(true);
    expect(box("Clear").checked).toBe(true);
    expect(box("Violet").checked).toBe(false);
    fireEvent.click(box("Rouge"));
    rerender(<BaguetteStack colours={all()} selected={handleOf("Pink")} />);
    expect(box("Pink").checked).toBe(false);
    expect(box("Rouge").checked).toBe(true);
  });
});
