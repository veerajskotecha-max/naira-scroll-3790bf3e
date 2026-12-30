import { render, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "fs";
import { resolve } from "path";
import { afterEach, describe, expect, it } from "vitest";
import { OFFER_WORDS } from "@/lib/theOffer";
import AnnouncementBar from "./AnnouncementBar";

afterEach(cleanup);

const bar = () =>
  render(
    <MemoryRouter>
      <AnnouncementBar />
    </MemoryRouter>,
  );

const lines = (container: HTMLElement) => [...container.querySelectorAll("a > div > span")].map((s) => s.firstChild?.textContent ?? "");

describe("AnnouncementBar", () => {
  /* The owner asked (2 Nov 2026) for the offer to lead the strip. There is
     one offer now, and the shipping and limited-batch lines follow it. No
     code is named in the header (the owner's earlier ask). */
  it("leads with the shop's one offer, then the shipping and limited-batch lines, and says no other", () => {
    const { container } = bar();
    const offer = OFFER_WORDS.line.toUpperCase();
    expect(new Set(lines(container))).toEqual(new Set([offer, "FREE INSURED SHIPPING", "MADE IN LIMITED BATCHES"]));
    expect(lines(container).slice(0, 3)).toEqual([offer, "FREE INSURED SHIPPING", "MADE IN LIMITED BATCHES"]);
    expect(container.querySelector("a")?.getAttribute("aria-label")).toBe(
      `Shop the jewellery — ${OFFER_WORDS.line.toLowerCase()}, free insured shipping, made in limited batches`,
    );
    expect(container.textContent).not.toMatch(/BUY 2\W*(GET )?(EXTRA )?10%|BUY 3|CHAIN|₹|NAIRA10|B1G1|FRIENDS/);
  });

  /* The offer's words are lib/theOffer.ts's, never typed into the strip. */
  it("reads the offer from its own place", () => {
    const src = readFileSync(resolve(__dirname, "AnnouncementBar.tsx"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(src).toMatch(/OFFER_WORDS\.line/);
    expect(src).not.toMatch(/\d+%|get 1|half price/i);
  });

  /* A longer run on the same 22 s would race. The duration grows with the
     run so the letters keep the pace they had: 22 s for 108 characters, a
     line's padding and star counted as 13. */
  it("keeps the strip's pace whatever the lines are", () => {
    const { container } = bar();
    const seconds = parseFloat((container.querySelector(".animate-marquee") as HTMLElement).style.animationDuration);
    const all = lines(container);
    const half = all.slice(0, all.length / 2).reduce((sum, line) => sum + line.length + 13, 0);
    expect(seconds / half).toBeCloseTo(22 / 108, 2);
  });

  /* Three short lines are about 1,060px at desktop size: a half of the run
     holds them twice, or a wide screen would show the bare strip at its right
     edge before each loop. */
  it("fills a wide screen with one half of the run", () => {
    const { container } = bar();
    const all = lines(container);
    const half = all.slice(0, all.length / 2);
    expect(half).toHaveLength(6);
    expect(half.slice(0, 3)).toEqual(half.slice(3));
  });

  /* The marquee animates to translateX(-50%): the run must be exactly two
     identical halves or the loop visibly jumps. */
  it("renders an even run so the loop does not jump", () => {
    const { container } = bar();
    const spans = [...container.querySelectorAll("a > div > span")].map((s) => s.textContent);
    expect(spans.length % 2).toBe(0);
    expect(spans.slice(0, spans.length / 2)).toEqual(spans.slice(spans.length / 2));
  });

  /* The product page puts "nf-next" on the root, and that rule used to freeze
     the run and hide every line but the first — a shopper landing from an ad
     saw a still shipping bar and never the sale. No page may stop the strip or
     drop one of its lines. */
  it("keeps running and shows every line on the product page too", () => {
    const css = readFileSync(resolve(__dirname, "../index.css"), "utf8");
    const bodies = [...css.matchAll(/\[data-announcement\][^{]*\{([^}]*)\}/g)].map((m) => m[1]);
    expect(bodies.length).toBeGreaterThan(0);
    for (const body of bodies) {
      expect(body).not.toMatch(/animation:\s*none/);
      expect(body).not.toMatch(/display:\s*none/);
    }
  });
});
