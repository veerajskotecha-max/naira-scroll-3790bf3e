import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Look } from "@/lib/look";

/*
  Shop All and the product pages stand on white, with no colour on a button and
  the tints of the colour chosen kept, and the bag is white on every page it
  opens over; every other page of the shop, and the menu, stay exactly as they
  were (the owner, 23 Dec 2026).
*/
const shown = vi.hoisted(() => ({ look: "c" as string }));
vi.mock("@/lib/look", async (original) => ({ ...(await original<typeof import("@/lib/look")>()), useLook: () => shown.look as Look }));
/* A sheet imported as text is empty in the test runner: this one stands in for the bag's. */
vi.mock("./bag.css?inline", () => ({ default: "/* the bag's sheet */" }));

import LookStyles from "./LookStyles";

const at = (path: string, look: Look = "c") => {
  shown.look = look;
  const { container } = render(
    <MemoryRouter initialEntries={[path]}>
      <LookStyles />
    </MemoryRouter>,
  );
  return { white: container.querySelector("style[data-nf-white]"), look: container.querySelector("style[data-nf-look]") };
};
const read = (path: string) => readFileSync(resolve(__dirname, path), "utf8");
const css = read("./white.css").replace(/\/\*[\s\S]*?\*\//g, "");
const selectors = css.split("}").flatMap((rule) => (rule.includes("{") ? [rule.split("{")[0].trim()] : []));

afterEach(cleanup);

describe("the white pages", () => {
  it("are Shop All and the product pages, by every address that leads to one", () => {
    for (const path of ["/jewellery", "/jewellery/baguette-huggies", "/jewelry/baguette-huggies", "/preview/jewellery/baguette-huggies", "/product/baguette-huggies", "/products/baguette-huggies"])
      expect(at(path).white, path).not.toBeNull();
  });

  it("are no other page of the shop", () => {
    for (const path of ["/", "/jewellery/collections/rings", "/collections/rings", "/baguette-bracelet", "/square-bracelet", "/bold-nocturne-set", "/the-golden-hour", "/customize", "/gifting", "/journal", "/contact", "/faqs", "/account", "/nowhere"]) {
      const page = at(path);
      expect(page.white, path).toBeNull();
      expect(page.look, path).not.toBeNull();
    }
  });

  it("belong to the shop's own look: the former ones are as they were", () => {
    for (const look of ["now", "a", "b"] as const) expect(at("/jewellery", look).white, look).toBeNull();
  });

  it("write their sheet after the look's, so it is the one that counts", () => {
    shown.look = "c";
    const { container } = render(
      <MemoryRouter initialEntries={["/jewellery"]}>
        <LookStyles />
      </MemoryRouter>,
    );
    expect([...container.querySelectorAll("style")].map((style) => style.getAttributeNames()[0])).toEqual(["data-nf-look", "data-nf-white"]);
  });
});

describe("the white sheet", () => {
  it("leaves the bag and the menu alone: they open over every page, the menu on the ivory, the bag by a sheet of its own", () => {
    expect(selectors.length).toBeGreaterThan(15);
    for (const selector of selectors) {
      expect(selector).toMatch(/^html\[data-look="c"\]/);
      expect(selector).not.toMatch(/#nav-menu|data-bag|sp-goes|sp-gift/);
      // .nf-palette is the bag's own mark.
      if (selector.includes(".nf-clean")) expect(selector).toContain(".nf-clean:not(.nf-palette)");
    }
    expect(read("../CartDrawerNext.tsx")).toMatch(/className="nf-palette nf-clean /);
  });

  it("is found by Shop All, which carries its mark", () => {
    expect(read("../../pages/Jewellery.tsx").match(/<div data-shop-page className="relative bg-nf-ivory/g)).toHaveLength(1);
  });

  it("keeps the tints of the colour chosen: its soft ground, its frame in the colour choice, its line over the pinned buttons", () => {
    const look = read("./show.css");
    expect(look).toMatch(/\[data-sp-info\] \{ background: linear-gradient\(to bottom, var\(--tn-wash\)/);
    expect(look).toMatch(/\.nc-chip\[aria-checked="true"\] \{ border-color: var\(--tn-deep\); background: var\(--tn-wash\)/);
    expect(look).toMatch(/\.rn-bar \{ box-shadow: inset 0 2px 0 var\(--tn-line\)/);
    expect(css).not.toMatch(/data-sp-info|\.rn-bar/);
    // A size is a plain choice: framed in ink. A colour has its stone or metal in it (.gm).
    for (const selector of selectors.filter((one) => one.includes(".nc-chip"))) expect(selector).toContain('[aria-checked="true"]:not(:has(.gm))');
  });

  it("puts no colour on a button: ink, white and greys only", () => {
    const [, buttons] = read("./white.css").split("---------- buttons ----------");
    const greys = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      return Math.max(r, g, b) - Math.min(r, g, b) <= 6;
    };
    const rules = buttons.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[^\n]*\*\//, "").match(/\{[^}]*\}/g)!;
    for (const hex of rules.join(" ").match(/#[0-9A-F]{6}/gi)!) expect(greys(hex), hex).toBe(true);
    expect(rules.join(" ")).not.toMatch(/--tn|--lk-|gold/);
  });
});

describe("the bag's sheet", () => {
  const bag = read("./bag.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = bag.split("}").flatMap((rule) => (rule.includes("{") ? [rule.split("{").map((part) => part.trim())] : []));

  it("is written with the look on every page, white or ivory, and with no former look", () => {
    for (const path of ["/", "/jewellery", "/jewellery/baguette-huggies", "/jewellery/collections/rings", "/baguette-bracelet", "/product/baguette-huggies"]) {
      expect(at(path).look?.textContent, path).toContain("/* the bag's sheet */");
      cleanup();
    }
    for (const former of ["a", "b"] as const) {
      expect(at("/", former).look?.textContent, former).not.toContain("the bag's sheet");
      cleanup();
    }
  });

  it("touches the bag alone, by the mark only the bag carries", () => {
    const paints = rules.filter(([selector]) => !selector.includes(".film-grain"));
    expect(paints).toHaveLength(3);
    for (const [selector] of paints) expect(selector).toMatch(/^html\[data-look="c"\] \.nf-clean\.nf-palette(?![\w-])/);
    expect(read("../CartDrawerNext.tsx").match(/className="nf-palette nf-clean /g)).toHaveLength(1);
    expect(read("../../pages/admin/Performance.tsx")).not.toMatch(/nf-clean/);
  });

  it("takes the laptop's grain off the bag only while it is open, and changes no page that is at rest", () => {
    const [fade, open, ...more] = rules.filter(([selector]) => selector.includes(".film-grain"));
    expect(more).toHaveLength(0);
    expect(fade[1]).toBe("transition: opacity 0.4s ease;");
    expect(open[1]).toBe("opacity: 0;");
    for (const part of open[0].split(",")) expect(part.trim()).toMatch(/^html\[data-look="c"\] body:has\(> \.nf-clean\.nf-palette\) \.film-grain/);
    // The grain is the darkened edge's sibling, just before it.
    expect(read("../wow/FilmGrain.tsx")).toMatch(/className="film-grain [\s\S]*?\/>\s*<div className="absolute inset-0 \[background:radial-gradient/);
  });

  it("leaves no ivory in the bag: every place the look sets it by hand is answered here", () => {
    expect(bag).not.toMatch(/#FBF3EC|#F4EBE2|#FFFBF7/i);
    const show = read("./show.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const byHand = show.split("}").flatMap((rule) => (/\.sp-(goes|gift|stack|trust|linemark)/.test(rule) && /#FBF3EC|#F4EBE2/i.test(rule) ? [rule.split("{")[0].trim()] : []));
    expect(byHand.length).toBeGreaterThan(3);
    for (const selector of byHand) expect(bag, selector).toContain(selector.split(" ").pop()!);
  });

  it("keeps the offers' own colours and puts none on a button", () => {
    expect(bag).not.toMatch(/--lk-|nc-btn|data-checkout|data-earns|sp-gift(?!__photo)/);
    for (const hex of bag.match(/#[0-9A-F]{6}/gi)!) expect(["#FFFFFF", "#F6F5F4"], hex).toContain(hex);
  });
});
