import { describe, expect, it } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { returnVisibleCount } from "./listingReturn";

const pieces = Array.from({ length: 100 }, (_, i) => ({ handle: `piece-${i}` }) as JewelPiece);
describe("returnVisibleCount", () => {
  it("keeps the chosen card drawn when live sorting moves it past Show More", () => {
    expect(returnVisibleCount(pieces, "/jewellery/piece-75", 60, 30)).toBe(90);
  });
  it("preserves an already expanded listing", () => {
    expect(returnVisibleCount(pieces, "/jewellery/piece-12", 90, 30)).toBe(90);
  });
  it("does not expand fresh visits or invent a missing product", () => {
    expect(returnVisibleCount(pieces, undefined, 30, 30)).toBe(30);
    expect(returnVisibleCount(pieces, "/jewellery/unlisted", 60, 30)).toBe(60);
  });
});