import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { siteRoutes } from "../../scripts/routes";
import { SQUARE_PATH } from "@/data/squareBracelet";
import { routeKeyFor } from "./routeCode";

/* The adverts link here: a path that fell to Coming Soon, or that was never
   pre-built, would spend the advert's click on a blank first paint. */
describe("the square and round bracelets' route", () => {
  it("is /square-bracelet", () => {
    expect(SQUARE_PATH).toBe("/square-bracelet");
  });

  it("names its page's code, so the page is fetched with the route", () => {
    expect(routeKeyFor("/square-bracelet")).toBe("SquareBracelet");
  });

  it("is pre-built and in the sitemap", () => {
    expect(siteRoutes.map((route) => route.path)).toContain("/square-bracelet");
  });

  it("is a route of the app", () => {
    expect(readFileSync(resolve(__dirname, "../App.tsx"), "utf8")).toMatch(/<Route path="\/square-bracelet" element={<SquareBracelet \/>} \/>/);
  });
});
