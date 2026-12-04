import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/*
  The landing page's own rules hold the clean system's discipline
  (clean/cleanCss.test.ts): every rule inside .nf-clean, so no other page
  changes; colour only through the --nc- tokens (a swatch's tint is the
  stone's and comes from the colour list, never from here); square corners,
  no shadow; nothing under 12px; hover only where there is a pointer that
  hovers, so a phone's tap does not leave a hover look stuck on.
*/
const css = readFileSync(resolve(__dirname, "baguette.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/* Every selector, with the @media and @supports wrappers peeled off. */
const selectors = () => {
  const flat = css.replace(/@(media|supports)[^{]*\{/g, "");
  return [...flat.matchAll(/(^|[};])\s*([^{}@;]+)\{/g)].map((m) => m[2].trim()).filter(Boolean);
};

describe("baguette.css", () => {
  it("keeps every rule inside the .nf-clean scope", () => {
    const all = selectors();
    expect(all.length).toBeGreaterThan(20);
    for (const selector of all) {
      for (const part of selector.split(",")) expect(part.trim(), selector).toMatch(/^\.nf-clean\s/);
    }
  });

  it("adds no colour of its own", () => {
    expect(css).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/);
    const colours = [...css.matchAll(/(?:^|[;{\s])(?:color|background(?:-color)?|border(?:-color)?|outline):\s*([^;}]+)/g)].map((m) => m[1].trim());
    for (const value of colours) expect(value, value).toMatch(/^(0|transparent|none|var\(--nc-[a-z-]+\)|\d+px solid var\(--nc-[a-z-]+\))$/);
  });

  it("has no radius, shadow or gradient", () => {
    expect(css).not.toMatch(/radius/);
    expect(css).not.toMatch(/shadow/);
    expect(css).not.toMatch(/gradient\(/);
  });

  it("sets no text under 12px", () => {
    const sizes = [...css.matchAll(/font:\s*\d+\s+(\d+)px/g), ...css.matchAll(/font-size:\s*(\d+)px/g)].map((m) => Number(m[1]));
    expect(sizes.length).toBeGreaterThan(0);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
  });

  it("gives hover styles only to devices that hover", () => {
    const outside = css.replace(/@media \(hover: hover\)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
    expect(outside).not.toMatch(/:hover/);
  });
});
