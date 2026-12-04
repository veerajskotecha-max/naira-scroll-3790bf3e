import { describe, expect, it } from "vitest";
import { siteRoutes } from "../../scripts/routes";
import { BAGUETTE_PATH } from "@/data/baguetteBracelet";
import { routeKeyFor } from "./routeCode";

/* The adverts link here: a path that fell to Coming Soon, or that was never
   pre-built, would spend the advert's click on a blank first paint. */
describe("the Baguette Bracelet's route", () => {
  it("is /baguette-bracelet", () => {
    expect(BAGUETTE_PATH).toBe("/baguette-bracelet");
  });

  it("names its page's code, so the page is fetched with the route", () => {
    expect(routeKeyFor("/baguette-bracelet")).toBe("BaguetteBracelet");
  });

  it("is pre-built and in the sitemap", () => {
    expect(siteRoutes.map((route) => route.path)).toContain("/baguette-bracelet");
  });
});
