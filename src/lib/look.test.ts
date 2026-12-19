import { describe, expect, it } from "vitest";
import { menuLabel, readLook, titleCase } from "./look";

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
});
