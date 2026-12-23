import { beforeEach, describe, expect, it, vi } from "vitest";
import { isSerif, menuLabel, titleCase } from "./look";

/** The switch as a page opened at this address finds it: it is read once for each page load. */
const openedAt = async (address: string) => {
  vi.resetModules();
  window.history.replaceState(null, "", address);
  return import("./look");
};
const mark = () => document.documentElement.dataset.look;

describe("the look of the shop", () => {
  beforeEach(() => {
    sessionStorage.clear();
    delete document.documentElement.dataset.look;
  });

  it("is Showpiece for every shopper, on any page", async () => {
    for (const address of ["/", "/jewellery", "/jewellery/heartbead-bracelet?colour=silver", "/jewellery?look=", "/jewellery?look=z"]) {
      delete document.documentElement.dataset.look;
      const { LIVE, readLook } = await openedAt(address);
      expect(LIVE).toBe("c");
      expect(readLook()).toBe("c");
      expect(mark()).toBe("c");
    }
    /* Nothing is kept for a shopper who asked for nothing. */
    expect(sessionStorage.getItem("naira-look")).toBeNull();
  });

  /* A pre-built page is saved in the live look, its mark already on <html>. */
  it("shows the shop as it was to a visit that asks for it, and takes the live look's mark off the page", async () => {
    document.documentElement.dataset.look = "c";
    expect((await openedAt("/jewellery?look=now")).readLook()).toBe("now");
    expect(mark()).toBeUndefined();
    /* The visit's next page keeps it, whatever that page came with. */
    document.documentElement.dataset.look = "c";
    expect((await openedAt("/jewellery/heartbead-bracelet")).readLook()).toBe("now");
    expect(mark()).toBeUndefined();
    /* And ?look=c is the way back. */
    expect((await openedAt("/jewellery?look=c")).readLook()).toBe("c");
    expect(mark()).toBe("c");
  });

  it("sets menu words in title case for the serif looks only", () => {
    expect(titleCase("TRACK ORDER")).toBe("Track Order");
    expect(menuLabel("CUSTOM OUTFITS", "c")).toBe("Custom Outfits");
    expect(menuLabel("CUSTOM OUTFITS", "b")).toBe("Custom Outfits");
    expect(menuLabel("CUSTOM OUTFITS", "a")).toBe("CUSTOM OUTFITS");
    expect(menuLabel("CUSTOM OUTFITS", "now")).toBe("CUSTOM OUTFITS");
    expect([isSerif("b"), isSerif("c"), isSerif("a"), isSerif("now")]).toEqual([true, true, false, false]);
  });
});
