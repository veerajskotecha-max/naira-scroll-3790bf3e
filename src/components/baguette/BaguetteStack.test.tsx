import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baguetteBraceletSnapshot } from "@/data/baguetteBraceletSnapshot";
import { coloursOf, type BaguetteColour } from "@/lib/baguetteBracelet";
import { OFFER_WORDS } from "@/lib/theOffer";
import { cartLineFor } from "@/lib/variants";
import BaguetteStack from "./BaguetteStack";

/*
  "Stack the colours" prices several colours together through promo.ts and
  adds them with one press. Every bracelet is ₹2,299, and one of every two is
  free: she pays for one of two, for two of three and for two of four. The sums
  are written out here by hand; the offer's own words are read from
  lib/theOffer.ts, and typed out in theOffer.test.ts.
*/
const EACH = 2299;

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
const label = () => document.querySelector("[data-stack-label]")?.textContent;
const nudge = () => document.querySelector("[data-stack-nudge]")?.textContent;
const addButton = () => document.querySelector("[data-stack-add]") as HTMLButtonElement;

describe("Stack the colours: the figures", () => {
  it("opens on the colour being looked at and Clear, the two with the offer on them", () => {
    stack();
    expect(baguetteBraceletSnapshot.every((piece) => piece.price === EACH)).toBe(true);
    expect(box("Violet").checked).toBe(true);
    expect(box("Clear").checked).toBe(true);
    /* 2 × 2,299 = 4,598, and one of the two is free: 2,299 to pay. */
    expect(total()).toBe("2 pieces together: ₹2,299was ₹4,598");
    expect(sum()).toContain("You save ₹2,299");
    expect(label()).toBe("1 piece free");
    /* A third is one to pay for, so nothing nudges for it. */
    expect(nudge()).toBeUndefined();
    expect(addButton().textContent).toBe("Add 2 pieces₹2,299");
  });

  it("makes every second colour free, and says how many are", () => {
    stack();
    fireEvent.click(box("Navy"));
    /* Three come to 6,897. One is free: 4,598 to pay. */
    expect(total()).toBe("3 pieces together: ₹4,598was ₹6,897");
    expect(sum()).toContain("You save ₹2,299");
    expect(label()).toBe("1 piece free");
    expect(addButton().textContent).toBe("Add 3 pieces₹4,598");
    /* The fourth is free too, and it is said before she ticks it. */
    expect(nudge()).toBe("Tick one more, it is free.");
    fireEvent.click(box("Noir"));
    /* Four come to 9,196. Two are free: still 4,598 to pay. */
    expect(total()).toBe("4 pieces together: ₹4,598was ₹9,196");
    expect(sum()).toContain("You save ₹4,598");
    expect(label()).toBe("2 pieces free");
    expect(nudge()).toBeUndefined();
    expect(addButton().textContent).toBe("Add 4 pieces₹4,598");
  });

  it("with one colour ticked names the offer, at the piece's own price, and says what a second does", () => {
    stack();
    fireEvent.click(box("Clear"));
    expect(label()).toBe(OFFER_WORDS.name);
    expect(total()).toBe("1 piece: ₹2,299");
    expect(sum()).not.toContain("You save");
    expect(nudge()).toBe("Tick one more, it is free.");
  });

  /* With a piece in the bag the figure is the change to the bag's total, never
     a price for the ticked ones alone. A second piece of the same price is free
     and changes nothing, and that is said in words, not as "₹0". */
  it("with one piece already in the bag, says what the ticked colours do to its total", () => {
    inTheBag("Violet");
    stack();
    expect(box("Clear").checked).toBe(true);
    expect([...document.querySelectorAll(".bq-tile input:checked:not(:disabled)")]).toHaveLength(1);
    expect(total()).toBe("Your total stays the same");
    expect(sum()).toContain("You save ₹2,299");
    expect(label()).toBe("1 piece free");
    expect(nudge()).toBeUndefined();
    expect(addButton().textContent).toBe("Add 1 piece");
    fireEvent.click(box("Navy"));
    /* Three with the one in the bag: 4,598 to pay, less the 2,299 there. */
    expect(total()).toBe("Adds₹2,299to your total");
    expect(sum()).toContain("You save ₹2,299");
    expect(nudge()).toBe("Tick one more, it is free.");
    expect(addButton().textContent).toBe("Add 2 pieces");
  });

  it("with two or three in the bag, counts on from them", () => {
    inTheBag("Navy", "Pink");
    stack();
    /* 2,299 to pay for the two. With Violet and Clear there are four, two of
       them free: 4,598, 2,299 more. */
    expect(total()).toBe("Adds₹2,299to your total");
    expect(sum()).toContain("You save ₹2,299");
    expect(label()).toBe("1 piece free");
    expect(nudge()).toBeUndefined();
    /* The label is about what the ticks bring: one more free piece, the ₹2,299.
       Violet alone is the third: it is paid in full, and the next one is free. */
    fireEvent.click(box("Clear"));
    expect(total()).toBe("Adds₹2,299to your total");
    expect(sum()).not.toContain("You save");
    expect(label()).toBe(OFFER_WORDS.name);
    expect(nudge()).toBe("Tick one more, it is free.");
    cleanup();
    inTheBag("Navy", "Pink", "Rouge");
    stack();
    /* 4,598 to pay for the three. Violet is the free fourth, Clear is paid. */
    expect(total()).toBe("Adds₹2,299to your total");
    expect(sum()).toContain("You save ₹2,299");
    expect(label()).toBe("1 piece free");
    fireEvent.click(box("Clear"));
    expect(total()).toBe("Your total stays the same");
    expect(sum()).toContain("You save ₹2,299");
    expect(label()).toBe("1 piece free");
    expect(nudge()).toBeUndefined();
  });

  /* A code of an ended offer kept from an earlier visit changes none of it. */
  it("takes nothing off for a code of an ended offer", () => {
    localStorage.setItem("naira-promo-code", "FRIENDSANDFAMILY");
    stack();
    fireEvent.click(box("Clear"));
    expect(total()).toBe("1 piece: ₹2,299");
    expect(label()).toBe(OFFER_WORDS.name);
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
