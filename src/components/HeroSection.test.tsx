import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "fs";
import { resolve } from "path";
import { afterEach, describe, expect, it } from "vitest";
import { OFFER_WORDS } from "@/lib/theOffer";
import HeroSection from "./HeroSection";

afterEach(cleanup);

/* The owner (2 Nov 2026): the offer in the home page's headline too. One
   quiet label under the headline, in the offer's own words, nothing to tap. */
describe("HeroSection: the offer under the headline", () => {
  it("states the shop's one offer under the headline, the same at every width", () => {
    const { container } = render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    );
    const line = container.querySelector("[data-hero-offer]") as HTMLElement;
    expect(line.textContent).toBe(OFFER_WORDS.line);
    expect(line.children).toHaveLength(0);
    expect(line.previousElementSibling?.tagName).toBe("H1");
    expect(line.querySelectorAll("a, button")).toHaveLength(0);
  });

  /* 9px read as dust on a phone; 11px is the floor for anything she must read. */
  it("sets the line at 11px or more", () => {
    const { container } = render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    );
    const line = container.querySelector("[data-hero-offer]") as HTMLElement;
    const sizes = [...line.className.matchAll(/text-\[(\d+(?:\.\d+)?)px\]/g)].map((m) => Number(m[1]));
    expect(sizes.length).toBeGreaterThan(0);
    sizes.forEach((px) => expect(px).toBeGreaterThanOrEqual(11));
  });

  it("reads the offer from its own place", () => {
    const src = readFileSync(resolve(__dirname, "HeroSection.tsx"), "utf8");
    const line = src.slice(src.indexOf("data-hero-offer"), src.indexOf("</p>", src.indexOf("data-hero-offer")));
    expect(line).toMatch(/OFFER_WORDS\.line/);
    expect(line).not.toMatch(/\d+%|get 1|half price/i);
  });
});
