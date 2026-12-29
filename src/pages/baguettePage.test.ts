import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/*
  The landing page sells the same listings the product page sells, so the two
  must never promise differently. Its Care answers are written out again (the
  product page's are inside its component), and this holds the wording of the
  two promises that carry a commitment to the product page's word for word.
*/
const read = (file: string) => readFileSync(resolve(__dirname, file), "utf8");
const landing = read("BaguetteBracelet.tsx");
const product = read("JewelDetailNext.tsx");

describe("the Baguette Bracelet page's promises", () => {
  it.each(["the finish is covered by our 3-year plating assurance", "Every Naira piece is made to be skin-safe for everyday wear"])(
    "says %s exactly as the product page does",
    (promise) => {
      expect(product).toContain(promise);
      expect(landing).toContain(promise);
    },
  );

  /* The care answers' sentences, whole, as source text: a word changed in one
     page and not the other fails here. */
  it("words both care answers identically", () => {
    const answers = (src: string) =>
      [...src.matchAll(/a: `([^`]*(?:plating assurance|skin-safe)[^`]*)`/g)].map((m) => m[1].replace(/\s+/g, " "));
    expect(answers(landing)).toHaveLength(2);
    expect(answers(landing)).toEqual(answers(product));
  });

  /* Two main landmarks, or a footer inside one, and a screen reader's "skip
     to main" lands in the wrong place. */
  it("has exactly one <main>, closed before the footer", () => {
    expect(landing.match(/<main[\s>]/g)).toHaveLength(1);
    expect(landing.match(/<\/main>/g)).toHaveLength(1);
    expect(landing.indexOf("</main>")).toBeGreaterThan(landing.indexOf("<main"));
    expect(landing.indexOf("</main>")).toBeLessThan(landing.indexOf("</Frame>"));
  });
});
