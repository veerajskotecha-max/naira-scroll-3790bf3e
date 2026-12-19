import { describe, expect, it } from "vitest";
import { jewellery as authored, type JewelCategory } from "@/data/jewellery";
import { jewellerySnapshot } from "@/data/jewellerySnapshot";
import { JEWELLERY_HANDLES } from "@/data/jewelleryHandles";
import { SHOP_LEADS, MOST_LOVED, leadsFor } from "@/data/shopLeads";
import { UNITS_SOLD } from "@/data/salesRank";

/* Kinds from the bundled catalogue, plus the pieces added after it was
   generated (checked against Shopify's product type, 19 Dec 2026). */
const kindOf = new Map<string, JewelCategory>([
  ...[...jewellerySnapshot, ...authored].map((p) => [p.handle, p.category] as const),
  ["two-tone-heart-snake-chain", "Necklaces"],
  ["tri-row-baguette-hoops", "Earrings"],
]);

describe("shop leads", () => {
  it("names each piece once per page, and only pieces the shop knows", () => {
    for (const [page, handles] of Object.entries(SHOP_LEADS)) {
      expect(new Set(handles).size, page).toBe(handles.length);
      for (const h of handles) expect(kindOf.has(h) || JEWELLERY_HANDLES.has(h), `${page}: ${h}`).toBe(true);
    }
  });

  it("leads each kind's page with pieces of that kind only", () => {
    for (const kind of ["Rings", "Bracelets", "Earrings", "Necklaces"] as const) {
      for (const h of SHOP_LEADS[kind]) expect(kindOf.get(h), h).toBe(kind);
    }
  });

  /* Not rows on the page (colour cards widen a lead, and a laptop shows
     three to a row): any four leads in a run are one of each kind. */
  it("mixes the four kinds through Shop All's leads, so it never opens on a run of rings", () => {
    const all = SHOP_LEADS.All;
    for (let i = 0; i + 4 <= all.length; i += 4) {
      expect(new Set(all.slice(i, i + 4).map((h) => kindOf.get(h))).size, all.slice(i, i + 4).join()).toBe(4);
    }
  });

  it("opens Shop All on the newest heart necklace and the best sellers", () => {
    expect(SHOP_LEADS.All.slice(0, 4)).toContain("two-tone-heart-snake-chain");
    expect(SHOP_LEADS.Necklaces[0]).toBe("two-tone-heart-snake-chain");
    for (const h of MOST_LOVED) expect(SHOP_LEADS.All.slice(0, 3)).toContain(h);
  });

  it("pins only pieces that have sold, besides the newest", () => {
    for (const h of new Set(Object.values(SHOP_LEADS).flat())) {
      if (h !== "two-tone-heart-snake-chain") expect(UNITS_SOLD[h]?.[0] ?? 0, h).toBeGreaterThan(0);
    }
  });

  it("falls back to Shop All's leads for a landing with no kind", () => {
    expect(leadsFor(undefined)).toBe(SHOP_LEADS.All);
    expect(leadsFor("Rings")).toBe(SHOP_LEADS.Rings);
  });
});

describe("sales counts", () => {
  it("are whole units, the last 30 days never more than the 90", () => {
    for (const [h, [d90, d30]] of Object.entries(UNITS_SOLD)) {
      expect(h).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(Number.isInteger(d90) && Number.isInteger(d30), h).toBe(true);
      expect(d30, h).toBeGreaterThanOrEqual(0);
      expect(d30, h).toBeLessThanOrEqual(d90);
    }
  });
});
