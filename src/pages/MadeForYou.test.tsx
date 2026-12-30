import type { ReactNode } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MadeForYou from "./MadeForYou";

vi.mock("@/components/calm/shop/Frame", () => ({ default: ({ children }: { children: ReactNode }) => <>{children}</> }));

/*
  The outfits hang in a row to be swiped, and the edge of the screen shows a part
  of the next one. The row grows with the height of the screen, and on a phone of
  390 x 844 the first outfit was so large that only three dots of the next one's
  black dress were left at the edge, like a speck of dirt. jsdom lays nothing
  out, so this works the row out from its rules and the pictures' own sizes.
*/
const css = readFileSync(resolve(__dirname, "../components/calm/calm.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const rules = (block: RegExp): Record<string, string> =>
  Object.fromEntries([...css.match(block)![1].matchAll(/([\w-]+):\s*([^;]+);/g)].map((rule) => [rule[1], rule[2]]));
const PAGE = rules(/^\.ca \{([^}]*)\}/m);
const NARROW = rules(/@media \(max-width: 345px\) \{\n[\s\S]*?^ {2}\.ca \{([^}]*)\}/m);
const RAIL = rules(/^\.ca-custom__rail \{([^}]*)\}/m);
/* The line below the head takes its height from the first screen too. */
const OVER = css.match(/--over: ([\d.]+px);/)![1];

/** What a length in the stylesheet comes to on a screen of this size, in px. Below 600px wide: from there on other rules hold. */
const px = (length: string, wide: number, high: number): number => {
  const sum = length
    .replace(/var\(--over, 0px\)/g, OVER)
    .replace(/var\((--[\w-]+)\)/g, (_, name) => `(${px((wide <= 345 && NARROW[name]) || PAGE[name], wide, high)})`)
    .replace(/([\d.]+)(px|vw|svh)/g, (_, n, unit) => `(${n} * ${unit === "px" ? 1 : (unit === "vw" ? wide : high) / 100})`)
    .replace(/\b(calc|min|max)\(/g, (_, how) => (how === "calc" ? "(" : `Math.${how}(`));
  return new Function(`return ${sum}`)();
};

let outfits: number[]; // how wide each is for its height
beforeEach(() => {
  render(<HelmetProvider><MemoryRouter><MadeForYou /></MemoryRouter></HelmetProvider>);
  const rail = screen.getByRole("list", { name: "Outfits we have made" });
  outfits = within(rail).getAllByRole("img").map((img) => Number(img.getAttribute("width")) / Number(img.getAttribute("height")));
});
/** How much of the page's width the second and the third outfit take up before anything is swiped. */
const inSight = (wide: number, high: number) => {
  const of = (length: string) => px(length, wide, high);
  const row = Math.max(of(RAIL["min-height"]), Math.min(of(RAIL.height), of(RAIL["max-height"])));
  const page = of("var(--page)");
  const second = of(RAIL.padding.split(" ")[1]) + outfits[0] * row + of(RAIL.gap);
  const third = second + outfits[1] * row + of(RAIL.gap);
  return { second: Math.max(0, page - second) / page, third: Math.max(0, page - third) / page };
};

describe("the first screen of the custom outfits on a phone", () => {
  it.each([[390, 664], [390, 844], [360, 640], [360, 800], [320, 568], [375, 812], [412, 915], [430, 932]])(
    "shows enough of the next outfit at %i x %i to see that there is one",
    (wide, high) => {
      expect(inSight(wide, high).second).toBeGreaterThan(0.08);
      expect(inSight(wide, high).third).toBe(0);
    },
  );

  it("does so on every size in between, and on small tablets, where the page is narrower than the screen", () => {
    const specks: string[] = [];
    for (let wide = 320; wide < 600; wide += 4) {
      for (let tall = 1.5; tall < 2.45; tall += 0.05) {
        const { second, third } = inSight(wide, Math.round(wide * tall));
        if (second < 0.08 || third) specks.push(`${wide} x ${Math.round(wide * tall)}`);
      }
    }
    expect(specks).toEqual([]);
  });
});
