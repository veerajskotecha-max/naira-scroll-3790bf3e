import { describe, expect, it } from "vitest";
import { isSerif, menuLabel, readLook, titleCase } from "./look";

describe("the preview switch", () => {
  it("shows today's shop unless a link asks for a look", () => {
    expect(readLook()).toBe("now");
    expect(document.documentElement.dataset.look).toBeUndefined();
  });

  it("sets menu words in title case for the serif look only", () => {
    expect(titleCase("TRACK ORDER")).toBe("Track Order");
    expect(menuLabel("CUSTOM OUTFITS", "b")).toBe("Custom Outfits");
    expect(menuLabel("CUSTOM OUTFITS", "a")).toBe("CUSTOM OUTFITS");
    expect(menuLabel("CUSTOM OUTFITS", "now")).toBe("CUSTOM OUTFITS");
  });

  it("gives the third look the serif look's type", () => {
    expect(menuLabel("CUSTOM OUTFITS", "c")).toBe("Custom Outfits");
    expect([isSerif("b"), isSerif("c"), isSerif("a"), isSerif("now")]).toEqual([true, true, false, false]);
  });
});
