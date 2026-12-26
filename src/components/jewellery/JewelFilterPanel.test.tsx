import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import JewelFilterBar, { applyJewelFilters, emptyFilters, type JewelFilters } from "./JewelFilterBar";

const piece = (name: string, category: JewelPiece["category"], price: number, tags: string[] = [], availableForSale = true) =>
  ({ handle: name.toLowerCase().replace(/\W+/g, "-"), name, category, price, tags: ["Some Maker", "Edition Nine", ...tags], availableForSale }) as unknown as JewelPiece;
const PIECES = [
  piece("Twin Heart Studs", "Earrings", 899, ["Waterproof"]),
  piece("Framed Marquise Studs", "Earrings", 1099),
  piece("Heart Solitaire Huggies", "Earrings", 1099, ["Waterproof"]),
  piece("Bold Dome Huggies", "Earrings", 999, [], false),
  piece("Open Heart Layered Bracelet", "Bracelets", 1499),
  piece("Navy Baguette Bracelet", "Bracelets", 1299, ["Tennis"]),
];

let last: JewelFilters;
const Shop = ({ start = emptyFilters, pieces = PIECES, counted }: { start?: JewelFilters; pieces?: JewelPiece[]; counted?: boolean }) => {
  const [value, setValue] = useState(start);
  last = value;
  return (
    <>
      <JewelFilterBar pieces={pieces} value={value} onChange={setValue} quiet="px-3" counted={counted} />
      <ul>{applyJewelFilters(pieces, value).map((p) => <li key={p.handle}>{p.name}</li>)}</ul>
    </>
  );
};
const openPanel = () => fireEvent.click(screen.getByRole("button", { name: /^Filter/ }));
const shown = () => screen.queryAllByRole("listitem").map((li) => li.textContent);

describe("the filter panel", () => {
  it("offers the shop's words with their counts, and never a raw tag", () => {
    const { container } = render(<Shop />);
    openPanel();
    const style = screen.getByRole("group", { name: "Style" });
    expect(within(style).getAllByRole("button").map((b) => b.textContent)).toEqual(["Hoops & huggies2", "Studs2"]);
    expect(within(screen.getByRole("group", { name: "Motif" })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Hearts3"]);
    expect(container.textContent).not.toMatch(/some maker|edition nine/i);
  });

  it("narrows by a style and a motif together, and says how many it will show", () => {
    render(<Shop />);
    openPanel();
    expect(screen.getByRole("button", { name: "SHOW 6 PIECES" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Studs/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Hearts/ }));
    expect(last.tag).toBe("Studs,Hearts");
    expect(shown()).toEqual(["Twin Heart Studs"]);
    // The numbers follow what is chosen: one pair of heart hoops, one of heart studs.
    expect(screen.getByRole("button", { name: /^Hoops/ }).textContent).toBe("Hoops & huggies1");
    fireEvent.click(screen.getByRole("button", { name: "SHOW 1 PIECE" }));
    expect(screen.queryByRole("group", { name: "Style" })).toBeNull();
  });

  it("names what is chosen once shut, and lets each go", () => {
    render(<Shop start={{ ...emptyFilters, tag: "Everyday,Studs", inStockOnly: true, maxPrice: 1499.99 }} />);
    const row = screen.getByRole("group", { name: "Chosen filters" });
    expect(within(row).getAllByRole("button").map((b) => b.textContent)).toEqual(["Up to ₹1,499", "In stock", "Studs", "Everyday", "Clear all"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove Studs" }));
    expect(last.tag).toBe("Everyday");
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(last).toEqual(emptyFilters);
    expect(screen.queryByRole("group", { name: "Chosen filters" })).toBeNull();
  });

  it("ticks in stock and waterproof", () => {
    render(<Shop />);
    openPanel();
    fireEvent.click(screen.getByRole("checkbox", { name: "In stock only" }));
    expect(shown()).not.toContain("Bold Dome Huggies");
    fireEvent.click(screen.getByRole("checkbox", { name: /Waterproof/ }));
    expect(shown()).toEqual(["Twin Heart Studs", "Heart Solitaire Huggies"]);
  });

  it("cannot be led to an empty list by a word", () => {
    render(<Shop />);
    openPanel();
    fireEvent.change(screen.getByRole("slider", { name: "Maximum price" }), { target: { value: "900" } });
    expect(last.maxPrice).toBe(900);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: /^Hoops/ }).disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: /^Studs/ }).disabled).toBe(false);
  });

  it("shows no number before the whole catalogue is there", () => {
    const { container } = render(<Shop counted={false} />);
    openPanel();
    expect(container.querySelector(".nf-count")).toBeNull();
    expect(screen.getByRole("button", { name: "SHOW PIECES" })).toBeTruthy();
  });
});
