import { describe, expect, it } from "vitest";
import told from "@/data/calm/told.json";
import { orderedRealReviews } from "@/data/reviewWall";
import { index } from "./catalogue";
import { press } from "./press";

const plain = (s: string) => s.replace(/\s+/g, " ").trim();

describe("what the new pages quote", () => {
  it("is what customers wrote, word for word, with the stars they gave", () => {
    const wall = new Map(orderedRealReviews().map((r) => [plain(r.text), r.rating]));
    expect(told.reviews.length).toBeGreaterThan(0);
    for (const r of told.reviews) expect(wall.get(plain(r.text)), r.text).toBe(r.stars);
  });
  it("names nobody", () => {
    const names = orderedRealReviews().map((r) => r.name.split(" ")[0]);
    const said = JSON.stringify(told.reviews);
    for (const name of names) expect(said.includes(`"${name}`), name).toBe(false);
  });
});

describe("the papers that wrote about the shop", () => {
  it("stand in one picture, the same on every page", () => {
    expect(press.src).toBe(index.press);
  });
});
