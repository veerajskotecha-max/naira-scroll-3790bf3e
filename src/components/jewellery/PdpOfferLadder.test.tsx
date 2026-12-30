import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import PdpOfferLadder from "./PdpOfferLadder";
import { PROMO_EVENT } from "@/lib/promo";
import { OFFER_WORDS } from "@/lib/theOffer";

const cart = vi.hoisted(() => ({ items: [] as Array<{ price: number; quantity: number }>, totalItems: 0, subtotal: 0, setDrawerOpen: vi.fn() }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => cart }));
/* The bag as Shopify last confirmed it: one piece at each of these prices. */
const inBag = (...prices: number[]) => {
  cart.items = prices.map((price) => ({ price, quantity: 1 }));
  cart.totalItems = prices.length;
  cart.subtotal = prices.reduce((sum, price) => sum + price, 0);
};

beforeEach(() => {
  inBag();
  cart.setDrawerOpen.mockClear();
  localStorage.clear();
});
afterEach(cleanup);

/* The offer is a row of the product page's facts table, so it renders inside one. */
const row = (ui: React.ReactElement) => render(<dl>{ui}</dl>);
const rung = () => document.querySelector('[data-rung="2"]') as HTMLElement;
const mark = () => (rung().hasAttribute("data-current") ? "current" : rung().hasAttribute("data-reached") ? "reached" : "open");
const status = (container: HTMLElement) => container.querySelector("[aria-live] > p")?.textContent;
const source = () => readFileSync(resolve(__dirname, "PdpOfferLadder.tsx"), "utf8");

/*
  20 Nov 2026: the gold box (legend on its rule, serif numerals, dividers)
  became the OFFER row of the product page's table: the same rungs, the same
  per-piece prices and the same sentences from promo.ts, as plain words.
*/
describe("PdpOfferLadder: the offer on the older product page", () => {
  /* Two of one piece cost what one of them costs, so each comes to half of
     that, rounded as the bag rounds: two at ₹999 are ₹999, ₹499.50 each, said
     as ₹500. The step itself is called by the offer's name. */
  it.each([
    [999, "₹500 each"],
    [1199, "₹600 each"],
    [1499, "₹750 each"],
    [2399, "₹1,200 each"],
  ])("prices a ₹%i piece with the offer", (price, each) => {
    row(<PdpOfferLadder price={price} />);
    expect(document.querySelectorAll("[data-rung]")).toHaveLength(1);
    expect(rung().querySelector(".nc-rung__each")?.textContent).toBe(each);
    expect(rung().textContent).toBe(`${OFFER_WORDS.name}${each}`);
  });

  it("is the OFFER row of the facts table: a caps label and its values, no box", () => {
    const { container } = row(<PdpOfferLadder price={999} />);
    const fact = container.querySelector(".nc-facts__row") as HTMLElement;
    expect(fact.querySelector("dt")?.textContent).toBe("Offer");
    const ladder = fact.querySelector("dd [data-offer-ladder]") as HTMLElement;
    expect(ladder.getAttribute("role")).toBe("group");
    expect(ladder.getAttribute("aria-label")).toBe("Offer");
    expect(container.innerHTML).not.toMatch(/border|bg-|font-nf|font-cormorant|text-nf|tracking-/);
  });

  /* Palmonas makes the shopper copy a code. Here there is none to copy: the
     bag applies the rung and hands Fastrr the one code itself. */
  it("says it is applied in the bag, names no code and has nothing to tap while the bag is empty", () => {
    const { container } = row(<PdpOfferLadder price={999} />);
    expect(status(container)).toBe("Applied in your bag. No code needed.");
    expect(container.textContent).not.toMatch(/B1G1|BUY2|BUY3|NAIRA10|FRIENDSANDFAMILY/);
    expect(container.querySelectorAll("a, button")).toHaveLength(0);
    expect(container.querySelector("[data-offer-ladder]")?.getAttribute("data-state")).toBe("0");
    expect(mark()).toBe("open");
    // One line, and no room held for a second, so nothing below it is pushed down.
    expect((container.querySelector("[aria-live]") as HTMLElement).className).not.toMatch(/min-h-/);
  });

  /* Beside ₹1,199 a ₹999 piece is the free one: ₹1,199 to pay, as before.
     Beside ₹999 one of ₹2,399 is paid for and the ₹999 is free: ₹1,400 more. */
  it.each([
    [1199, 999, "Free with what is in your bag."],
    [999, 2399, "Adds ₹1,400 to your total, not ₹2,399: the lower-priced piece is free."],
  ])("follows the bag: one piece in it at ₹%i, this one at ₹%i counts as the second", (bag, price, says) => {
    inBag(bag);
    const { container } = row(<PdpOfferLadder price={price} />);
    expect(status(container)).toBe(says);
    expect(mark()).toBe("open");
  });

  /* Of ₹2,399 + ₹999 the ₹999 is free. With one more at ₹999 one of the two at
     ₹999 is free still: ₹3,398 to pay after ₹2,399, ₹999 more.
     Of ₹2,399 + ₹1,499 + ₹999 the ₹999 is free. With one at ₹1,599 the ₹1,499 is
     free as well: ₹3,998 to pay after ₹3,898, ₹100 more. */
  it.each([
    [[2399, 999], 999, "Buy 1 more, get 1 more free. This one adds ₹999 to your total."],
    [[2399, 1499, 999], 1599, "Adds ₹100 to your total, not ₹1,599: the lower-priced piece is free."],
  ])("follows the bag: pieces of different prices in it, %j, each counts at its own", (bag, price, says) => {
    inBag(...bag);
    const { container } = row(<PdpOfferLadder price={price} />);
    expect(status(container)).toBe(says);
  });

  /* The gold step says what two of this piece come to, each. The line under it
     says what this one adds to the bag there is, all of it at ₹999 here: as the
     third or the seventh it is paid for, as the fourth it is free. */
  it.each([
    [2, "Buy 1 more, get 1 more free. This one adds ₹999 to your total."],
    [3, "Free with what is in your bag."],
    [6, "Buy 1 more, get 1 more free. This one adds ₹999 to your total."],
  ])("at %i pieces the offer is on the bag, and the line says what this piece adds to it", (pieces, says) => {
    inBag(...Array<number>(pieces).fill(999));
    const { container } = row(<PdpOfferLadder price={999} />);
    expect(mark()).toBe("current");
    expect(container.querySelector("[data-offer-ladder]")?.getAttribute("data-state")).toBe("2");
    expect(status(container)).toBe(says);
    expect(rung().textContent).toContain("₹500 each");
    // The step the bag has is said, not only drawn.
    expect(rung().textContent).toContain("in your bag");
  });

  /* With pieces in the bag the one control is View bag: a text link with a
     full 44px target (clean.css `nc-tap`), floated to the right of the first
     line so the sentence runs round it. */
  it("opens the bag from View bag once it holds a piece", () => {
    inBag(999);
    const { container } = row(<PdpOfferLadder price={999} />);
    const button = screen.getByRole("button", { name: "View bag" });
    expect(button.className).toMatch(/\bnc-tap\b/);
    expect(button.className).toMatch(/\bnc-link\b/);
    expect(button.className).toMatch(/\bfloat-right\b/);
    expect(container.querySelectorAll("button")).toHaveLength(1);
    fireEvent.click(button);
    expect(cart.setDrawerOpen).toHaveBeenCalledWith(true);
  });

  /* On a 360px phone the add-on sentence takes two lines; the line holds that
     room from the first piece on, so a size chosen below never jumps as the
     sentence changes with the choice. */
  it("holds two lines' room for the sentence while the bag has pieces", () => {
    inBag(999, 999);
    const live = () => document.querySelector("[aria-live]") as HTMLElement;
    const { rerender } = row(<PdpOfferLadder price={999} />);
    expect(live().className).toMatch(/min-h-\[40px\]/);
    rerender(<dl><PdpOfferLadder price={999} preorder /></dl>);
    expect(live().className).toMatch(/min-h-\[40px\]/);
  });

  /* The codes of the offers that have ended, kept from an earlier visit. */
  it.each(["NAIRA10", "FRIENDSANDFAMILY", "BUY3"])("says nothing of a kept %s", (code) => {
    const { container } = row(<PdpOfferLadder price={999} />);
    act(() => {
      localStorage.setItem("naira-promo-code", code);
      window.dispatchEvent(new CustomEvent(PROMO_EVENT));
    });
    expect(container.querySelector("[aria-live]")?.textContent).toBe("Applied in your bag. No code needed.");
  });

  /* A sold-out size or metal is reserved on WhatsApp and never reaches the
     bag: its figures give way to one sentence, the rungs step back (and keep
     their second line's room in clean.css, so the size buttons below do not
     jump under the finger), and no rung is marked as the bag's, since this
     choice cannot join it. */
  it("quotes no per-piece price for a pre-order choice", () => {
    inBag(999, 999);
    const { container } = row(<PdpOfferLadder price={999} preorder />);
    expect(container.textContent).not.toMatch(/₹/);
    expect(status(container)).toBe("Not on pre-orders. In-stock pieces only.");
    expect(container.querySelector("[data-offer-ladder] ul")?.hasAttribute("data-muted")).toBe(true);
    expect(mark()).toBe("open");
    expect(container.querySelectorAll("button")).toHaveLength(0);
    expect(rung().textContent).toBe(OFFER_WORDS.name);
  });

  it("renders nothing without a price to work from", () => {
    const { container } = row(<PdpOfferLadder price={0} />);
    expect(container.querySelector("dl")?.innerHTML).toBe("");
  });

  /* The phone's buy bar keeps off this block while it is on screen
     (JewelDetailNext reads `[data-offer-ladder]`). Everything that marks the
     step, the reached one's gold included, is on the list inside it. */
  it("keeps the step in a list inside the block the buy bar keeps off", () => {
    inBag(999, 999);
    const { container } = row(<PdpOfferLadder price={999} />);
    const list = container.querySelector("[data-offer-ladder] ul") as HTMLElement;
    expect(list.className).toMatch(/\bnc-rungs\b/);
    expect([...list.children].map((li) => li.getAttribute("data-rung"))).toEqual(["2"]);
    expect(rung().closest("[data-offer-ladder] ul")).toBe(list);
    expect(rung().hasAttribute("data-current")).toBe(true);
    const page = readFileSync(resolve(__dirname, "../../pages/JewelDetailNext.tsx"), "utf8");
    expect(page).toContain('document.querySelector("[data-offer-ladder]")');
  });

  /* On a 320px phone three columns were 68px each and "Buy 2 · 10%" is as
     wide: the rungs ran into one another, no space between them. Under 360px
     each rung is a line of its own instead (kept with two rungs: the rule
     is the list's, whatever its length). */
  it("gives each rung its own line on a phone narrower than 360px", () => {
    const { container } = row(<PdpOfferLadder price={999} />);
    const list = container.querySelector("[data-offer-ladder] ul") as HTMLElement;
    expect(list.className).toContain("max-[359px]:!grid-flow-row");
    expect(list.className).toContain("max-[359px]:[&>li]:flex");
  });

  /* Nothing in the row is under 13px, and its type comes from the clean
     system: no sizes, faces or colours of its own. */
  it("sets no type or colour of its own", () => {
    const src = source().replace(/\/\*[\s\S]*?\*\//g, "");
    expect(src).not.toMatch(/text-\[|font-|tracking-|text-nf-|bg-nf-|border-nf-|#[0-9a-fA-F]{3,8}\b/);
    /* Its motion is clean.css's too, which stills everything under reduced motion. */
    expect(src).not.toMatch(/transition|animate-|duration-/);
  });

  /* No rate or rupee figure is typed into the component; all of it comes
     from promo.ts. */
  it("reads every rate and figure from promo.ts", () => {
    const src = source().replace(/\/\*[\s\S]*?\*\//g, "");
    expect(src).toMatch(/offers=\{QUANTITY_OFFERS\}/);
    expect(src).toMatch(/pieceAtRung\(price, offer\)/);
    expect(src).toMatch(/pdpOfferStatus\(/);
    expect(src).not.toMatch(/\d+%|0\.[123]\b|₹\d/);
  });
});
