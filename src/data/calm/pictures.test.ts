import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import index from "./index.json";
import told from "./told.json";

const file = (src: string) => `public${src.split("#")[0]}`;
const page = (p: { page: string }) => `public/assets/j/d/${p.page}.json`;

describe("the shop's own pictures", () => {
  it("are all there: in the lists, on the reels and on every piece's own page", () => {
    const pages = [...new Set(index.pieces.map(page))];
    expect(pages.filter((p) => !existsSync(p))).toEqual([]);
    const named = [JSON.stringify(index), JSON.stringify(told), ...pages.map((p) => readFileSync(p, "utf8"))].flatMap((s) => s.match(/\/assets\/[^"\\ ]+?\.(?:webp|jpe?g|png|avif|mp4)/g) ?? []);
    expect(named.length).toBeGreaterThan(1000);
    expect([...new Set(named)].filter((src) => !existsSync(file(src)))).toEqual([]);
  });

  /* A chain that stops in mid-air looks unfinished: in the lists she wears it, or the pendant stands there by itself. */
  it("show no chain that runs out of its photograph, wherever the pieces stand in a list", () => {
    const cut = index.pieces.filter((p) => "ends" in p && p.ends);
    expect(cut.length).toBeGreaterThan(0);
    for (const p of cut) expect("list" in p.tile && p.tile.list, p.handle).toBeTruthy();
  });

  it("are written with their own height, so that nothing moves when they come", () => {
    for (const p of index.pieces) if ("list" in p.tile && p.tile.list) expect(p.tile.list, p.handle).toMatch(/-list-[0-9a-f]{8}\.webp#1\.06$/);
  });
});
