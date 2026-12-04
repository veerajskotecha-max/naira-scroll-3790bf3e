import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { routeKeyFor } from "@/lib/routeCode";
import { siteRoutes } from "../../scripts/routes";
import { NOCTURNE_PATH } from "@/data/boldNocturneSet";

const read = (file: string) => readFileSync(resolve(__dirname, "..", file), "utf8");

describe("the Bold Nocturne set's route", () => {
  /* Without a route key the advert click waits for the page's code after
     React starts, a blank beat on a slow phone. */
  it("loads its page's code before the first render", () => {
    expect(NOCTURNE_PATH).toBe("/bold-nocturne-set");
    expect(routeKeyFor("/bold-nocturne-set")).toBe("BoldNocturneSet");
    expect(read("pageCode.ts")).toMatch(/BaguetteBracelet, BoldNocturneSet,/);
  });

  /* Off the route list the page is neither pre-built nor in the sitemap, and
     an advert click paints nothing until the app has loaded. */
  it("is pre-built and advertised", () => {
    expect(siteRoutes.some((r) => r.path === "/bold-nocturne-set" && !r.canonical)).toBe(true);
  });

  it("is routed in the app", () => {
    expect(read("App.tsx")).toMatch(/<Route path="\/bold-nocturne-set" element={<BoldNocturneSet \/>} \/>/);
  });
});
