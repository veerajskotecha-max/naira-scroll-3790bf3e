import { describe, expect, it } from "vitest";
import { SQUARE_GROUPS } from "@/data/squareBracelet";
import { squareBraceletSnapshot } from "@/data/squareBraceletSnapshot";

/*
  The square and round bracelets' landing page draws its colours from this
  snapshot until Shopify answers. A colour added to data/squareBracelet.ts
  without one would be missing from an advert's first paint, then pop in a
  second or two later, moving every swatch after it. If this fails, run:
    npx vite-node scripts/generate-square-snapshot.ts
*/
const REGENERATE = "run: npx vite-node scripts/generate-square-snapshot.ts";
const byHandle = new Map(squareBraceletSnapshot.map((piece) => [piece.handle, piece]));
const listed = SQUARE_GROUPS.flatMap((group) => group.colours.map((entry) => ({ ...entry, group: group.name })));

describe("the square and round bracelets' first paint", () => {
  it("has every listed colour", () => {
    const missing = listed.filter((entry) => !byHandle.has(entry.handle)).map((entry) => `${entry.group} ${entry.colour}`);
    expect(missing, `colours with no first-paint data; ${REGENERATE}`).toEqual([]);
  });

  /* An entry that is a placeholder would draw a price of ₹0 or a button
     that adds nothing, then flip once Shopify answers. */
  it("gives every colour a price, an image and a variant to add to the bag", () => {
    for (const { group, colour, handle } of listed) {
      const piece = byHandle.get(handle);
      const why = `${group} ${colour} (${handle}); ${REGENERATE}`;
      expect(piece?.price, why).toBeGreaterThan(0);
      expect(piece?.image, why).toBeTruthy();
      expect(piece?.variantId, why).toMatch(/^gid:\/\/shopify\/ProductVariant\/\d+$/);
    }
  });

  /* Each colour's swatch is one of its stones, cut from a photograph the
     listing must still have: a listing whose photograph was replaced shows a
     flat square until data/squareBracelet names the new one. */
  it("has each colour's swatch photograph among its listing's photographs", () => {
    const fileOf = (url: string) => url.split("?")[0].split("/").pop();
    const stale = listed
      .filter(({ handle, stone }) => !(byHandle.get(handle)?.gallery ?? []).some((url) => fileOf(url) === stone.photo))
      .map(({ group, colour }) => `${group} ${colour}`);
    expect(stale, "colours whose swatch photograph the listing no longer has; pick a stone in its new close photograph (data/squareBracelet `stone`)").toEqual([]);
  });

  /* The page never draws the run-together description, and it rode in the
     bundle and in every pre-built page's HTML. */
  it("carries no description", () => {
    expect(squareBraceletSnapshot.filter((piece) => "description" in piece).map((piece) => piece.handle), REGENERATE).toEqual([]);
  });
});
