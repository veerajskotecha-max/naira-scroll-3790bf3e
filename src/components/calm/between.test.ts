import { describe, expect, it } from "vitest";
import data from "@/data/calm/index.json";
import { between, EVERY, FIRST } from "./between";
import type { Piece } from "./types";

const piece = (handle: string, list?: string) => ({ handle, tile: { piece: `/${handle}.webp`, list } }) as unknown as Piece;
const cards = (n: number) => Array.from({ length: n }, (_, i) => ({ of: [piece(`p${i}`)] }));
const far = (list: { of: Piece[] }[], out: (Piece | undefined)[]) =>
  out.every((p, k) => {
    const own = list.findIndex((c) => c.of.some((o) => o.handle === p?.handle));
    return own < 0 || own < FIRST + EVERY * k - 5 || own > FIRST + EVERY * k + 6;
  });

describe("her photographs over the whole width", () => {
  it("stand one after every twelve cards, in their order, and never close to the end", () => {
    const list = cards(40);
    const out = between(list, [piece("a"), piece("b"), piece("c"), piece("d")]);
    expect(out.map((p) => p?.handle)).toEqual(["a", "b", "c"]);
    expect(between(cards(11), [piece("a")])).toEqual([]);
    expect(between(list, [])).toEqual([]);
  });

  it("are not next to the card of their own piece", () => {
    const list = cards(40);
    const out = between(list, [list[8].of[0], piece("b"), piece("c")]);
    expect(out.map((p) => p?.handle)).toEqual(["b", "p8", "c"]);
    expect(far(list, out)).toBe(true);
  });

  it("change places if the last one left would stand next to its own card", () => {
    const list = cards(40);
    const out = between(list, [piece("a"), piece("b"), list[30].of[0]]);
    expect(out.map((p) => p?.handle)).toEqual(["p30", "b", "a"]);
    expect(far(list, out)).toBe(true);
  });

  it("leave the place empty only where the card beside it shows the same photograph", () => {
    const list = cards(16);
    list[9] = { of: [piece("worn", "/worn-list.webp")] };
    expect(between(list, list[9].of)).toEqual([undefined]);
    expect(between(list, list[10].of).map((p) => p?.handle)).toEqual(["p10"]);
  });

  it("stand well in the shop as it is, on the whole list and among the necklaces", () => {
    const all = data.pieces as unknown as Piece[];
    const of = (key: string) => all.find((p) => p.handle === key)!;
    const list = data.cards.map((c) => ({ kind: c.kind, of: c.of.map(of) }));
    const wide = data.wide.map(of);
    const necks = list.filter((c) => c.kind === "Necklaces");
    for (const [cards, photos, places] of [[list, wide, wide.length], [necks, wide.filter((p) => necks.some((c) => c.of.includes(p))), 3]] as const) {
      const out = between(cards, photos);
      expect(out.filter(Boolean)).toHaveLength(places);
      expect(far(cards, out)).toBe(true);
    }
  });
});
