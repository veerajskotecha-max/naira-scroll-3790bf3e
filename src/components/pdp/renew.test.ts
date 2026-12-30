import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { addOnEffect } from "@/lib/promo";
import { OFFER_WORDS } from "@/lib/theOffer";
import { bundleEffect, ledeOf, nextPieceLine, OFFER_OPEN_LINE, offerLine, oneOf, setLede } from "./renew";

/*
  The renewed product page's own wording and arithmetic (renew.ts) and its
  stylesheet (renew.css). The figures are worked out here from the offer as the
  shop says it, not from its code: one of every two pieces in the bag is free,
  always the ones that cost least. So she pays for the dearer half of them, and
  of three or five for the odd one too. The offer's own words are read from
  lib/theOffer.ts.
*/
const total = (prices: readonly number[]) => prices.reduce((sum, price) => sum + price, 0);
const toPay = (prices: readonly number[]) => total([...prices].sort((a, b) => b - a).slice(0, Math.ceil(prices.length / 2)));
const bagOf = (...prices: number[]) => ({ subtotal: total(prices), totalItems: prices.length, lines: prices.map((price) => ({ price })) });
const inr = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
const ENDED = ["BUY2", "BUY3", "NAIRA10", "FRIENDSANDFAMILY"];

describe("ledeOf: one sentence of the piece's own description, under the price", () => {
  it("takes a short first sentence, with its full stop", () => {
    expect(ledeOf("Texture does the talking here. These hoops measure about 25mm across.")).toBe("Texture does the talking here.");
    expect(ledeOf("A first piece of gold, and a quiet one. Three pieces, one box.")).toBe("A first piece of gold, and a quiet one.");
  });

  it("does not stop at a decimal point or an abbreviation without a space after it", () => {
    expect(ledeOf("Just 2.5 mm of gold on the finger. It stacks with anything.")).toBe("Just 2.5 mm of gold on the finger.");
  });

  it("gives nothing when the first sentence is too long to read at a glance", () => {
    const long = `${"A very long opening that keeps going and going, well past what a glance can take in, ".repeat(2).trim()}. Then more.`;
    expect(ledeOf(long)).toBeNull();
  });

  it("gives nothing for an announcement or a question: only a plain sentence about the piece", () => {
    expect(ledeOf("Adjustable version is live! A cushion-cut stone in a halo of smaller ones.")).toBeNull();
    expect(ledeOf("Looking for an everyday ring? This is the one.")).toBeNull();
  });

  it("gives nothing when the description is one sentence (it would only be said twice), too short, or missing", () => {
    expect(ledeOf("Texture does the talking here.")).toBeNull();
    expect(ledeOf("Gold. And then a long second sentence about it.")).toBeNull();
    expect(ledeOf("")).toBeNull();
    expect(ledeOf(undefined)).toBeNull();
  });
});

describe("setLede: a piece sold as a set says what is in it", () => {
  it("uses the listing's own Set row, as one sentence", () => {
    expect(setLede("Three pairs, huggie hoops, clover studs and round solitaire studs")).toBe("In the set: three pairs, huggie hoops, clover studs and round solitaire studs.");
    expect(setLede("Pendant necklace and matching stud pair.")).toBe("In the set: pendant necklace and matching stud pair.");
  });

  it("keeps an abbreviation's capitals", () => {
    expect(setLede("CZ studs and a chain")).toBe("In the set: CZ studs and a chain.");
  });

  it("gives nothing for a missing row, a stub, or a row too long to read at a glance", () => {
    expect(setLede(undefined)).toBeNull();
    expect(setLede("Two")).toBeNull();
    expect(setLede("A very long list of everything in the box, ".repeat(4))).toBeNull();
  });
});

describe("bundleEffect: what ticked pieces add to the bag, by the bag's own arithmetic", () => {
  const empty = bagOf();

  it("leaves the cheaper half of them free, of two, three or four", () => {
    for (const prices of [[1899, 1799], [1899, 1799, 1599], [1899, 1799, 1599, 1599]]) {
      const sum = total(prices);
      const adds = toPay(prices);
      expect(bundleEffect(empty, prices)).toEqual({ sum, adds, saves: sum - adds, rate: (sum - adds) / sum });
    }
  });

  it("reads like this in rupees", () => {
    /* 1,899 + 1,799 = 3,698, and the 1,799 is free. */
    expect(bundleEffect(empty, [1899, 1799])).toEqual({ sum: 3698, adds: 1899, saves: 1799, rate: 1799 / 3698 });
    /* With a third of 1,599 it is 5,297. One of three is free, the 1,599: 3,698 to pay. */
    expect(bundleEffect(empty, [1899, 1799, 1599])).toEqual({ sum: 5297, adds: 3698, saves: 1599, rate: 1599 / 5297 });
    /* A fourth of 1,599 is free too: 3,198 off 6,896, and still 3,698 to pay. */
    expect(bundleEffect(empty, [1899, 1799, 1599, 1599])).toEqual({ sum: 6896, adds: 3698, saves: 3198, rate: 3198 / 6896 });
  });

  it("gives nothing away with one piece on its own", () => {
    expect(bundleEffect(empty, [1899])).toEqual({ sum: 1899, adds: 1899, saves: 0, rate: 0 });
  });

  it("counts the pieces already in the bag: what these add, not a price for them alone", () => {
    /* One ₹4,299 piece in the bag. With 1,899 + 1,799 there are three, 7,997
       before the offer, and the 1,799 is free: 6,198 to pay, 1,899 more than
       the 4,299 already there. */
    expect(bundleEffect(bagOf(4299), [1899, 1799])).toEqual({ sum: 3698, adds: 1899, saves: 1799, rate: 1799 / 7997 });
    /* One of ₹899 in the bag is itself the free one of the three: 3,698 to
       pay, 2,799 more than the 899. */
    expect(bundleEffect(bagOf(899), [1899, 1799])).toEqual({ sum: 3698, adds: 2799, saves: 899, rate: 899 / 4597 });
  });

  it("says no saving where the piece adds more than its own price", () => {
    /* 2,899 + 2,499 in the bag, the 2,499 free. With one of 899 that one is
       free instead, and the 2,499 is paid. */
    expect(bundleEffect(bagOf(2899, 2499), [899])).toEqual({ sum: 899, adds: 2499, saves: 0, rate: 899 / 6297 });
  });

  it("never makes the total less, whatever is added to whatever bag", () => {
    for (const bag of [[], [1599], [4299, 899], [2899, 2499, 899], [1799, 1799, 1799, 1799]]) {
      for (const prices of [[699], [1899], [4899], [1899, 1799], [4899, 1799, 699]]) {
        const { adds } = bundleEffect(bagOf(...bag), prices);
        expect(adds).toBe(toPay([...bag, ...prices]) - toPay(bag));
        expect(adds).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("is promo.ts's addOnEffect when one piece is added", () => {
    for (const bag of [empty, bagOf(4299), bagOf(4299, 2699), bagOf(4299, 2699, 1799)]) {
      const one = addOnEffect(bag, 1899);
      expect(bundleEffect(bag, [1899])).toMatchObject({ adds: one.adds, saves: one.saves, rate: one.rate });
    }
  });

  it("is the same with a code of an ended offer", () => {
    for (const promoCode of ENDED) {
      for (const prices of [[1899], [1899, 1799]]) expect(bundleEffect({ ...empty, promoCode }, prices)).toEqual(bundleEffect(empty, prices));
    }
  });
});

describe("offerLine: what adding this piece does to the bag, in words that say whose figure it is", () => {
  it("says that it is on every piece, and which one is free, on an empty bag", () => {
    expect(offerLine(bagOf(), 1899)).toBe(OFFER_OPEN_LINE);
    expect(OFFER_OPEN_LINE).toBe(OFFER_WORDS.how);
  });

  it("beside one piece says that this one is free, or what it adds to the total and which one is free then, never a third price for it", () => {
    for (const inTheBag of [1099, 1899, 4299, 12000]) for (const price of [1099, 1899, 4299, 8999]) {
      /* Of two she pays for the dearer one. */
      const adds = Math.max(inTheBag, price) - inTheBag;
      const line = adds === 0 ? "Free with what is in your bag." : `Your total goes up by ${inr(adds)}, not ${inr(price)}: the lower-priced piece is free.`;
      expect(offerLine(bagOf(inTheBag), price)).toBe(line);
    }
  });

  it("reads like this in rupees", () => {
    /* 1,899 and 4,299: the 1,899 is free, so 4,299 to pay, 2,400 more than now. */
    expect(offerLine(bagOf(1899), 4299)).toBe("Your total goes up by ₹2,400, not ₹4,299: the lower-priced piece is free.");
    expect(offerLine(bagOf(4299), 1899)).toBe("Free with what is in your bag.");
    expect(offerLine(bagOf(1899), 1899)).toBe("Free with what is in your bag.");
  });

  it("says the same of a fourth piece", () => {
    /* 4,299 and 2,699 to pay, the 1,799 free. A fourth is free up to 2,699. */
    const three = bagOf(4299, 2699, 1799);
    expect(offerLine(three, 2699)).toBe("Free with what is in your bag.");
    /* One of 3,199 is paid in place of the 2,699, 500 more. */
    expect(offerLine(three, 3199)).toBe("Your total goes up by ₹500, not ₹3,199: the lower-priced piece is free.");
  });

  it("says what is free in a bag of two or four already and that it goes on, and gives no figure", () => {
    expect(offerLine(bagOf(1899, 1799), 1899)).toBe(`1 piece free in your bag. ${OFFER_WORDS.even}.`);
    expect(offerLine(bagOf(1899, 1799, 1599, 1599), 1899)).toBe(`2 pieces free in your bag. ${OFFER_WORDS.even}.`);
    /* A cheaper third takes the free place, and the ₹1,799 she had for nothing is paid: said, since the button names ₹899. */
    expect(offerLine(bagOf(1899, 1799), 899)).toBe(`1 piece free in your bag. ${OFFER_WORDS.even}. This one adds ₹1,799 to your total.`);
  });

  it("stops selling a piece the bag already holds, and says what one more would do", () => {
    for (const bag of [bagOf(1899), bagOf(1899, 1899, 1899)]) expect(offerLine(bag, 1899, true)).toBe(`This piece is in your bag. ${OFFER_WORDS.odd}.`);
    for (const bag of [bagOf(1899, 1899), bagOf(1899, 1899, 1899, 1899)]) expect(offerLine(bag, 1899, true)).toBe(`This piece is in your bag. ${OFFER_WORDS.even}.`);
  });

  it("is the same with a code of an ended offer", () => {
    for (const promoCode of ENDED) for (const bag of [bagOf(), bagOf(2199), bagOf(2199, 1599), bagOf(2199, 1599, 1599)]) {
      expect(offerLine({ ...bag, promoCode }, 1899)).toBe(offerLine(bag, 1899));
    }
  });

  it("never says a percentage, a sum that is none, or that nothing is free", () => {
    for (const totalItems of [0, 1, 2, 3, 4, 5]) {
      const bag = bagOf(...Array.from({ length: totalItems }, () => 2199));
      for (const price of [899, 2199, 4299]) for (const inBag of [false, true]) {
        const line = offerLine(bag, price, inBag && totalItems > 0);
        expect(line).not.toMatch(/%|\b0 pieces|NaN|undefined|₹-|₹0\b/);
        expect(line.length).toBeGreaterThan(10);
      }
    }
  });
});

describe("nextPieceLine and oneOf: the small words", () => {
  it("says what the next piece does while that is the free one: with one in the bag, three or five", () => {
    for (const totalItems of [1, 3, 5]) expect(nextPieceLine(totalItems)).toBe(OFFER_WORDS.odd);
    /* And up to what price, where that is known. */
    expect(nextPieceLine(1, 1899)).toBe("Add one more, free up to ₹1,899");
    expect(nextPieceLine(3, 1799)).toBe("Add one more, free up to ₹1,799");
  });

  it("says nothing while the next piece is one to pay for", () => {
    for (const totalItems of [0, 2, 4]) expect(nextPieceLine(totalItems)).toBe("");
  });

  it("names one piece of a category", () => {
    expect(["Necklaces", "Bracelets", "Rings", "Earrings"].map(oneOf)).toEqual(["Necklace", "Bracelet", "Ring", "Earrings"]);
  });
});

const css = readFileSync(resolve(__dirname, "renew.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const selectors = [...css.matchAll(/(^|\})\s*([^{}@]+)\{/g)]
  .flatMap((m) => m[2].split(",").map((s) => s.trim()))
  .filter((s) => s && !/^(from|to|\d+%)$/.test(s));

describe("renew.css", () => {
  /* One exception, and it is still this page's alone: the site's film-grain
     layer, hidden while html carries nf-next, the class only the product
     page sets (and takes off when it is left). */
  const FILM = ["html.nf-next .film-grain", "html.nf-next .film-grain + div"];
  it("keeps every rule inside the .nf-clean scope, so no other page can be touched by it", () => {
    expect(selectors.length).toBeGreaterThan(40);
    for (const selector of selectors) expect(selector.startsWith(".nf-clean") || FILM.includes(selector)).toBe(true);
    expect(selectors.filter((selector) => !selector.startsWith(".nf-clean"))).toEqual(FILM);
    const page = readFileSync(resolve(__dirname, "../../pages/JewelDetailNext.tsx"), "utf8");
    expect(page).toMatch(/root\.classList\.add\("nf-next"\);\s*return \(\) => root\.classList\.remove\("nf-next"\);/);
  });

  it("caps the phone's photo frame on a short screen, and only the frame", () => {
    expect(css).toMatch(/@media \(max-width: 767px\) \{\s*\.nf-clean \.rn-frame \{ max-height: max\(240px, calc\(100vh - 310px\)\); \}/);
    expect(css).toMatch(/@supports \(height: 100svh\) \{\s*\.nf-clean \.rn-frame \{ max-height: max\(240px, calc\(100svh - 310px\)\); \}/);
  });

  it("starts the rows under the buttons from the page's left edge", () => {
    const rule = (name: string) => css.match(new RegExp(`\\.nf-clean ${name} \\{([^}]*)\\}`))?.[1] ?? "";
    expect(rule("\\.rn-ship")).not.toMatch(/justify-content: center|text-align: center/);
    expect(rule("\\.rn-pay\\.rn-pay--marks")).toMatch(/justify-content: flex-start/);
    /* The bag's own line of marks and words stays centred over Checkout. */
    expect(rule("\\.rn-pay")).toMatch(/justify-content: center/);
  });

  it("adds three tints to the clean palette and no other colour", () => {
    const tokens = [...css.matchAll(/(--rn-[a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2].toUpperCase()]);
    expect(tokens).toEqual([
      ["--rn-gold-wash", "#F3E6CE"],
      ["--rn-sage", "#5F8279"],
      ["--rn-sage-wash", "#E7EEEA"],
    ]);
    expect(css.match(/#[0-9A-Fa-f]{3,8}\b/g)).toHaveLength(3);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/);
  });

  it("adds no face, radius, shadow or gradient, and no text under 11px", () => {
    expect(css).not.toMatch(/font-family|border-radius|box-shadow|text-shadow|gradient\(/);
    const sizes = [...css.matchAll(/font-size:\s*(\d+)px/g)].map((m) => Number(m[1]));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(11);
    expect(css).not.toMatch(/!important/);
  });

  it("stills its motion for people who ask for less, and hides nothing until the page is armed", () => {
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toMatch(/\.rn-dot::after \{ animation: none/);
    expect(reduced).toMatch(/\.rn-armed \.rn-reveal \{ opacity: 1; transform: none; transition: none; \}/);
    /* A section is only ever clear under .rn-armed, which the script adds. */
    for (const rule of css.match(/[^{}]*\{[^{}]*opacity:\s*0[^{}]*\}/g) ?? []) {
      if (/\.rn-reveal/.test(rule)) expect(rule).toMatch(/\.rn-armed/);
    }
  });

  /* The bundle's tick is drawn over the middle of its box, in a layer above
     the input (it is transformed). In a browser a tap there landed on the
     drawing and ticked nothing; it must let taps through. */
  it("lets taps pass through the bundle's drawn tick to its input", () => {
    expect(css).toMatch(/\.nf-clean \.rn-check svg \{[^}]*pointer-events: none/);
    const bundle = readFileSync(resolve(__dirname, "PdpBundle.tsx"), "utf8");
    expect(bundle).toMatch(/<label className="rn-check" data-on=\{on \? "" : undefined\}>\s*<input\s+type="checkbox"/);
  });

  it("moves only transform, opacity, colour and the offer line's width", () => {
    const moved = [...css.matchAll(/transition:\s*([^;]+);/g)].flatMap((m) => m[1].split(",").map((part) => part.trim().split(/\s+/)[0]));
    expect([...new Set(moved)].sort()).toEqual(["background-color", "border-color", "color", "none", "opacity", "transform", "width"]);
  });
});
