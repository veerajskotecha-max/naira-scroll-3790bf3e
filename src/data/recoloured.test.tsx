import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { andRecoloured, Recoloured } from "@/components/calm/bits";
import { RECOLOURED, recolouredOf } from "./recoloured";

const HERE = join(process.cwd(), "public/assets/j");
const pieces: Record<string, unknown> = Object.assign({}, ...readdirSync(join(HERE, "d")).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(HERE, "d", f), "utf8")).pieces));
type Shown = { say: string; whole?: { src: string; thumb: string }; tile?: string; jewel?: string; her?: { on: string; near: string } };
const picture = (src: string) => src.split("#")[0].split("/").pop()!;
const colours = Object.values(pieces).flatMap((p) => ((p as { choice?: { of: Shown[] }[] }).choice ?? []).map((c) => c.of));

describe("the photographs that were coloured to show another colour", () => {
  it("are all pictures the product pages still have", () => {
    const all = JSON.stringify(pieces);
    for (const file of Object.keys(RECOLOURED)) {
      expect(existsSync(join(HERE, file)), file).toBe(true);
      expect(all.includes(`/assets/j/${file}`), file).toBe(true);
    }
  });

  it("say what the shop calls the colour they stand under, and one it has besides", () => {
    const found = new Set<string>();
    for (const of of colours)
      for (const o of of)
        for (const src of [o.whole?.src, o.whole?.thumb, o.tile, o.jewel, o.her?.on, o.her?.near]) {
          const as = recolouredOf(src);
          if (!as) continue;
          found.add(picture(src!));
          expect(as[1], src).toBe(o.say);
          expect(of.map((x) => x.say).filter((say) => say !== o.say), src).toContain(as[0]);
        }
    // Only the silver Crystal Filament is a piece of its own; all others are a colour of one.
    expect(Object.keys(RECOLOURED).filter((f) => !found.has(f)).every((f) => f.startsWith("crystal-filament-bracelet-silver-"))).toBe(true);
  });

  it("carry the words, and what they were taken in where they are seen large", () => {
    const src = "/assets/j/north-star-bangle-gold-worn-160c0e9c.webp#1.25";
    expect(render(<Recoloured src={src} />).container.textContent).toBe("Recoloured photo");
    expect(render(<Recoloured src={src} large />).container.textContent).toBe("Photographed in silver, recoloured to gold");
    expect(andRecoloured(src)).toBe(", a recoloured photo");
  });

  it("and no other photograph does", () => {
    for (const src of [undefined, "", "/assets/j/north-star-bangle-worn-b854f5d0.webp#1.25"]) {
      expect(render(<Recoloured src={src} />).container.innerHTML).toBe("");
      expect(andRecoloured(src)).toBe("");
    }
  });
});
