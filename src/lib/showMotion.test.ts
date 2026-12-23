import { describe, expect, it, vi } from "vitest";
import { CARD_PHOTO, cardPhotoFor, cardPhotoIn, endLandingAtFirstPress, isLanding, openWithMorph } from "./showMotion";

/* Look "c": the photograph a shop card hands to the page it opens. */
const shop = (file: string, query = "v=1") => `https://cdn.shopify.com/s/files/1/0680/files/${file}?${query}`;

describe("the photograph a card hands to its page", () => {
  const from = { [CARD_PHOTO]: shop("hoops_1.jpg", "v=1&width=500") };

  it("sits behind the page's first photograph only when it is the same picture", () => {
    expect(cardPhotoFor(from, shop("hoops_1.jpg"))).toBe(from[CARD_PHOTO]);
    expect(cardPhotoFor(from, shop("hoops_2_worn.jpg"))).toBeUndefined();
    expect(cardPhotoFor(from, undefined)).toBeUndefined();
    expect(cardPhotoFor(null, shop("hoops_1.jpg"))).toBeUndefined();
  });

  it("is only ever one of the shop's own photographs", () => {
    expect(cardPhotoFor({ [CARD_PHOTO]: "https://example.com/s/files/1/0680/files/hoops_1.jpg" }, shop("hoops_1.jpg"))).toBeUndefined();
    expect(cardPhotoFor({ [CARD_PHOTO]: "javascript:alert(1)" }, shop("hoops_1.jpg"))).toBeUndefined();
    expect(cardPhotoFor({ [CARD_PHOTO]: 7 }, shop("hoops_1.jpg"))).toBeUndefined();
  });

  it("says which of the piece's photographs was tapped, so the page can open on it", () => {
    const gallery = [shop("hoops_2_worn.jpg"), shop("hoops_1.jpg"), shop("hoops-size-guide.jpg")];
    expect(cardPhotoIn(from, gallery)).toBe(gallery[1]);
    expect(cardPhotoIn({ [CARD_PHOTO]: shop("another.jpg") }, gallery)).toBeUndefined();
    expect(cardPhotoIn(undefined, gallery)).toBeUndefined();
  });
});

describe("opening a piece", () => {
  it("simply opens the page where the browser cannot grow the photograph", () => {
    const go = vi.fn();
    openWithMorph(document.createElement("img"), go, Promise.resolve());
    expect(go).toHaveBeenCalledTimes(1);
  });
});

/* The page a shopper lands on stands still (look/landing.test.tsx). One with
   nothing pre-built in it is drawn by the app alone, and may make its entrance. */
describe("a page that was not pre-built", () => {
  it("is no landing", () => {
    expect(document.getElementById("root")).toBeNull();
    expect(isLanding()).toBe(false);
    expect(() => endLandingAtFirstPress()()).not.toThrow();
  });
});
