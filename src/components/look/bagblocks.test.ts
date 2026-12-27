import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/* The bag built of blocks (bagblocks.css): what it may touch and what it may not. */
const read = (file: string) => readFileSync(resolve(__dirname, file), "utf8");
const css = read("./bagblocks.css").replace(/\/\*[\s\S]*?\*\//g, "");
const selectors = css
  .replace(/@media[^{]*\{([\s\S]*?\})\s*\}/g, "$1")
  .split("}")
  .flatMap((rule) => (rule.includes("{") ? [rule.split("{")[0].trim()] : []));

describe("the bag built of blocks", () => {
  it("touches the bag alone, by the mark only the bag carries", () => {
    expect(selectors.length).toBeGreaterThan(20);
    for (const selector of selectors) expect(selector).toMatch(/^html\[data-look="c"\] \.nf-clean\.nf-palette(?![\w-])/);
  });

  it("is written after the bag's own sheet", () => {
    expect(read("./LookStyles.tsx")).toContain("css + show + gem + bag + blocks : css");
  });

  it("brings no colour of its own: white, the near-white tint and the hairline's tone", () => {
    for (const hex of css.match(/#[0-9A-F]{3,8}\b/gi) ?? []) expect(["#FFFFFF", "#F6F5F4", "#DCD4CE"], hex).toContain(hex);
    expect(css).not.toMatch(/border-radius|box-shadow|--lk-/);
  });

  it("finds the parts it frames where the bag writes them", () => {
    const line = read("../cart/BagLine.tsx");
    for (const part of ["data-line-photo", "data-line-say", "data-line-foot"]) {
      expect(line, part).toContain(`${part}=""`);
      expect(css, part).toContain(`[${part}]`);
    }
    const empty = read("../cart/BagEmpty.tsx");
    for (const part of ["data-piece-card", "data-piece-slot"]) expect(empty, part).toContain(part);
    const bag = read("../CartDrawerNext.tsx");
    for (const part of ["data-bag-list", "data-bag-foot", "data-checkout"]) expect(bag, part).toContain(part);
  });

  it("gives every cell of the strip a finger's size", () => {
    expect(css).toMatch(/\[data-line-foot\] \.nc-stepper \{ grid-template-columns: 44px 40px 44px; height: 44px;/);
    expect(css).toMatch(/\[data-line-foot\] \.nc-stepper button \{ height: 44px; \}/);
  });
});
