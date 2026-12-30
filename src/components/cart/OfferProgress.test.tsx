import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OFFER_WORDS, THE_OFFER } from "@/lib/theOffer";
import OfferProgress from "./OfferProgress";

afterEach(cleanup);

/* The former bag's band, over the shop's one offer. Its step and rate are read
   from promo.ts; the offer itself is typed out in lib/theOffer.test.ts. */
const pct = `${Math.round(THE_OFFER.rate * 100)}%`;

describe("OfferProgress", () => {
  it("is headed by the offer's own name", () => {
    render(<OfferProgress totalItems={1} />);
    expect(screen.getByText(OFFER_WORDS.name)).toBeInTheDocument();
  });

  it("pushes the shopper towards the offer before she has it", () => {
    render(<OfferProgress totalItems={1} />);
    expect(screen.getByText(`Add 1 piece, save ${pct}`)).toBeInTheDocument();
  });

  it.each([2, 3, 7])("at %i pieces, says the bag has its best price and asks for no more", (pieces) => {
    render(<OfferProgress totalItems={pieces} />);
    expect(screen.getByText(`${pct} off — your best price`)).toBeInTheDocument();
    expect(screen.queryByText(/add \d/i)).not.toBeInTheDocument();
  });

  /* The step stays on show at every state, and it is the only one. */
  it.each([1, 2, 3, 5])("shows the one step at %i pieces", (pieces) => {
    const { container } = render(<OfferProgress totalItems={pieces} />);
    expect([...container.querySelectorAll("li")].map((li) => li.textContent)).toEqual([`2 pieces${pct} off`]);
  });

  it("puts its marker in the middle of the track, over its label", () => {
    const { container } = render(<OfferProgress totalItems={2} />);
    const marks = [...container.querySelectorAll('[role="progressbar"] > span[aria-hidden]')] as HTMLElement[];
    expect(marks.map((m) => m.style.left)).toEqual(["50%"]);
    expect(container.querySelector("ul")?.className).toMatch(/grid-cols-1/);
  });

  /* The bag has the rate already: the band must not offer it again. */
  it("never offers a saving the bag already has", () => {
    render(<OfferProgress totalItems={1} appliedRate={THE_OFFER.rate} quiet />);
    expect(screen.getByText(`${pct} off — your best price`)).toBeInTheDocument();
    expect(screen.queryByText(/add \d/i)).not.toBeInTheDocument();
  });

  it("shows no name and no labels in the quiet bag", () => {
    render(<OfferProgress totalItems={1} quiet />);
    expect(screen.getByText(`Add 1 piece, save ${pct}`)).toBeInTheDocument();
    expect(screen.queryByText("2 pieces")).not.toBeInTheDocument();
    expect(screen.queryByText(OFFER_WORDS.name)).not.toBeInTheDocument();
  });

  /* A bag past the offer must not report more progress than exists — an
     aria-valuenow above aria-valuemax is invalid and read out as nonsense. */
  it("reports progress to a screen reader, never past the offer", () => {
    render(<OfferProgress totalItems={1} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", String(THE_OFFER.minQuantity));
    cleanup();
    render(<OfferProgress totalItems={9} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(THE_OFFER.minQuantity));
  });
});
