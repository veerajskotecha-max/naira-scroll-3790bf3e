import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import ToneRail from "./ToneRail";

/* PREVIEW ONLY (look "c", lib/look.ts): the row of colours over Shop All. */
const piece = (handle: string, name: string, materials: string): JewelPiece =>
  ({ handle, name, category: "Bracelets", sku: "", number: "1", price: 999, priceLabel: "₹999", image: "", gallery: [], description: "", materials, tags: [materials], options: [], variants: [] }) as unknown as JewelPiece;
const many = (n: number, name: string, materials: string) => Array.from({ length: n }, (_, i) => piece(`${name}-${materials}-${i}`.toLowerCase().replace(/\s+/g, "-"), `${name} ${i}`, materials));
const shop = [...many(4, "Emerald Line Bracelet", "18k Gold Tone Plated"), ...many(3, "Plain Cuff", "Silver Tone Plated"), ...many(1, "Ruby Line Bracelet", "18k Gold Tone Plated")];
const words = () => screen.getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent);

afterEach(cleanup);

describe("the row of colours", () => {
  it("counts the pieces once the whole catalogue is here, and leaves out a colour with fewer than three", () => {
    render(<ToneRail pieces={shop} value={null} onChange={() => {}} />);
    expect(words()).toEqual(["All", "Gold, 5 pieces", "Silver, 3 pieces", "Green, 4 pieces"]);
  });

  it("is there before the catalogue is, in the shop's colours and without a number that would change", () => {
    const { container } = render(<ToneRail pieces={shop.slice(0, 2)} value={null} onChange={() => {}} counted={false} />);
    expect(words()).toEqual(["All", "Gold", "Silver", "Pearl", "Green", "Red", "Pink", "Violet", "Blue", "Black"]);
    /* The counts' line is kept, so the row is as tall as it will be. */
    expect([...container.querySelectorAll("small")].map((el) => el.textContent)).toEqual(Array(9).fill("\u00a0"));
    expect(container.textContent).not.toMatch(/\d/);
  });

  it("keeps a colour that is being shopped, however few pieces it has", () => {
    render(<ToneRail pieces={shop} value="red" onChange={() => {}} />);
    expect(words()).toContain("Red, 1 piece");
    cleanup();
    render(<ToneRail pieces={[]} value="aqua" onChange={() => {}} counted={false} />);
    expect(words()).toContain("Aqua");
  });

  it("a second tap lets the colour go", () => {
    const onChange = vi.fn();
    render(<ToneRail pieces={shop} value="green" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /^Green/ }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    fireEvent.click(screen.getByRole("button", { name: /^Silver/ }));
    expect(onChange).toHaveBeenLastCalledWith("silver");
  });
});
