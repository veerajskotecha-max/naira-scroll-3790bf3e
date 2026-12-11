import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "fs";
import { resolve } from "path";
import { BagReturns, SimpleLadder } from "./CartDrawerNext";

afterEach(cleanup);

describe("SimpleLadder: quantity offers and spend-based gift", () => {
  it.each([1, 2, 3, 4, 5])("keeps quantity eligibility at %i pieces", (totalItems) => {
    const { container } = render(<SimpleLadder totalItems={totalItems} goodsTotal={3000} />);
    const reached = [...container.querySelectorAll("[data-rung]")].map((rung) => rung.hasAttribute("data-reached"));
    expect(reached).toEqual([totalItems >= 2, totalItems >= 3]);
    expect(container.querySelector("[data-chain-gift]")?.hasAttribute("data-reached")).toBe(false);
  });
  it.each([[4999, false], [5000, true], [5500, true]] as const)("qualifies the gift at ₹%i: %s", (goodsTotal, eligible) => {
    const { container } = render(<SimpleLadder totalItems={3} goodsTotal={goodsTotal} />);
    expect(container.querySelector("[data-chain-gift]")?.hasAttribute("data-reached")).toBe(eligible);
  });
});

/* The bag names the returns policy and sends the shopper to it: a promise
   with no page behind it is the kind of line that turns into a WhatsApp
   argument. It promises nothing the policy does not: "Easy 7-day exchange &
   returns" said more than the page it opens (the copy review, 25 Nov 2026). */
describe("BagReturns: the bag's returns line", () => {
  it("names the 7-day returns policy, and promises no more than it", () => {
    render(
      <MemoryRouter>
        <BagReturns />
      </MemoryRouter>,
    );
    expect(screen.getByText("7-day returns policy")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/easy|exchange/i);
  });

  it("links to the policy that spells the window out", () => {
    render(
      <MemoryRouter>
        <BagReturns />
      </MemoryRouter>,
    );
    const line = screen.getByText("7-day returns policy").closest("a");
    expect(line).toHaveAttribute("href", "/exchange-return-policy");
  });

  /* Words only: the arrow that used to sit before them is gone. */
  it("is a text link with no icon", () => {
    const { container } = render(
      <MemoryRouter>
        <BagReturns />
      </MemoryRouter>,
    );
    expect(container.querySelector("svg, img")).toBeNull();
    expect(container.querySelector("[data-returns]")?.className).toMatch(/\bnc-link\b/);
  });
});

/* Three of one piece divide a rounded total by three: at 20%, the rate when
   this was found, three ₹999 pieces came to ₹2,398, and "₹799.33 each"
   would read like an error. Each
   shows in whole rupees, as the product page quotes it; the line total stays
   the exact rupee figure the checkout charges. */
describe("bag line prices", () => {
  it("shows each piece's price in whole rupees", () => {
    const src = readFileSync(resolve(__dirname, "CartDrawerNext.tsx"), "utf8");
    expect(src).toMatch(/const formatUnitPrice = \(n: number\) => `₹\$\{Math\.round\(n\)\.toLocaleString\("en-IN"\)\}`/);
    expect(src).not.toMatch(/maximumFractionDigits: 2/);
  });
});

/* The clean system's one rule for the bag (SPEC section 2): type and colour
   come from the nc- classes and the --nc- tokens and from nowhere else.
   Tailwind utilities in the bag's files are layout only, so a font, a text
   size, a brand colour utility, a radius, a shadow or a raw hex value in any
   of them is a drift back to the old look. */
describe("the bag's files draw from the clean system alone", () => {
  const FILES = ["CartDrawerNext.tsx", "cart/BagLine.tsx", "cart/BagOffer.tsx", "cart/BagEmpty.tsx", "cart/BagTrust.tsx"];
  /* Comments may name what was removed; the rule is about the code. */
  const code = (file: string) =>
    readFileSync(resolve(__dirname, file), "utf8")
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
  const FORBIDDEN: Array<[string, RegExp]> = [
    ["a font utility", /(^|[\s"'`{])!?font-[a-z]/m],
    ["an arbitrary text size or colour", /(^|[\s"'`{:])!?text-\[/m],
    ["a brand text colour utility", /text-nf-/],
    ["a brand fill utility", /bg-nf-/],
    ["a brand border utility", /border-nf-/],
    ["a tracking utility", /(^|[\s"'`{:])!?-?tracking-/m],
    ["a radius utility", /(^|[\s"'`{:])!?rounded(-|\b)/m],
    ["a shadow utility", /(^|[\s"'`{:])!?shadow(-|\b)/m],
    ["the old palette's variables", /--nf-/],
    ["a raw hex colour", /#[0-9a-fA-F]{3,8}\b/],
    ["an rgb or hsl colour", /\b(rgba?|hsla?)\(/],
    ["the UPI discs", /UpiBadges/],
    ["the card marks", /PayMarks/],
    ["the shared button", /components\/ui\/button/],
  ];

  it.each(FILES)("%s", (file) => {
    const text = code(file);
    for (const [what, pattern] of FORBIDDEN) expect(pattern.test(text), `${file} uses ${what}`).toBe(false);
  });

  it("carries the clean root on the sheet and writes its stylesheet inside it", () => {
    const text = code("CartDrawerNext.tsx");
    expect(text).toMatch(/className=\{?[`"]nf-palette nf-clean /);
    expect(text).toMatch(/<CleanStyles \/>/);
    expect(text).toMatch(/closeClassName="hidden"/);
  });

  /* The reminder does not make a sitewide-sale claim. */
  it("does not revive the old sitewide-sale wording anywhere in the bag", () => {
    for (const file of FILES) expect(code(file)).not.toMatch(/sitewide sale/i);
  });
});
