import { describe, expect, it } from "vitest";
import { BAGUETTE_COLOURS } from "@/data/baguetteBracelet";
import { baguetteBraceletSnapshot } from "@/data/baguetteBraceletSnapshot";

/*
  The Baguette Bracelet landing page draws its colours from this snapshot
  until Shopify answers. A colour added to data/baguetteBracelet.ts without
  one would be missing from an advert's first paint, then pop in a second or
  two later, moving every swatch after it. If this fails, run:
    npx vite-node scripts/generate-baguette-snapshot.ts
*/
const REGENERATE = "run: npx vite-node scripts/generate-baguette-snapshot.ts";
const byHandle = new Map(baguetteBraceletSnapshot.map((piece) => [piece.handle, piece]));

describe("the Baguette Bracelet's first paint", () => {
  it("has every listed colour", () => {
    const missing = BAGUETTE_COLOURS.filter((entry) => !byHandle.has(entry.handle)).map((entry) => entry.colour);
    expect(missing, `colours with no first-paint data; ${REGENERATE}`).toEqual([]);
  });

  /* An entry that is a placeholder would draw a price of ₹0 or a button
     that adds nothing, then flip once Shopify answers. */
  it("gives every colour a price, an image and a variant to add to the bag", () => {
    for (const { colour, handle } of BAGUETTE_COLOURS) {
      const piece = byHandle.get(handle);
      const why = `${colour} (${handle}); ${REGENERATE}`;
      expect(piece?.price, why).toBeGreaterThan(0);
      expect(piece?.image, why).toBeTruthy();
      expect(piece?.variantId, why).toMatch(/^gid:\/\/shopify\/ProductVariant\/\d+$/);
    }
  });

  /* The page orders four photographs by their numbers and draws the size
     guide in the Details row: a colour short of either changes kind or loses
     its guide when picked. */
  it("gives every colour its four photographs and a size guide", () => {
    for (const { colour, handle } of BAGUETTE_COLOURS) {
      const piece = byHandle.get(handle);
      const why = `${colour} (${handle}); ${REGENERATE}`;
      const shots = (piece?.gallery ?? []).map((url) => /-(\d\d)\.[a-z]+(\?|$)/i.exec(url)?.[1]).filter(Boolean).sort();
      expect(shots, why).toEqual(["01", "02", "03", "04"]);
      expect(piece?.sizeGuide, why).toMatch(/size-guide/);
    }
  });

  /* The page never draws the run-together description, and it rode in the
     bundle and in every pre-built page's HTML. */
  it("carries no description", () => {
    expect(baguetteBraceletSnapshot.filter((piece) => "description" in piece).map((piece) => piece.handle), REGENERATE).toEqual([]);
  });
});
