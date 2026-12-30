import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { faqSections } from "@/data/faqs";
import { RETURN_OFFERS } from "@/lib/trust";
import ExchangeReturnPolicy from "./ExchangeReturnPolicy";

vi.mock("@/components/calm/shop/Frame", () => ({ default: ({ children }: { children: ReactNode }) => <main>{children}</main> }));

/* A faulty piece or a wrong size: a repair, a replacement, store credit or a refund (the owner, 30 Dec 2026:
   "Refund is also there"). The same four stand wherever they are listed, and none of them with a condition. */
describe("what the shop offers for a faulty piece or a wrong size", () => {
  it("names all four", () => {
    expect(RETURN_OFFERS).toBe("a repair, a replacement, store credit or a refund");
  });

  it("lists the four on the returns page, the refund without conditions", () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <ExchangeReturnPolicy />
        </MemoryRouter>
      </HelmetProvider>,
    );
    const list = screen.getByText("Store credit").closest("ul")!;
    expect([...list.children].map((li) => li.textContent)).toEqual([
      "A repair",
      "A replacement, in the right size if the size was wrong",
      "Store credit",
      "A refund",
    ]);
    expect(document.body.textContent).not.toMatch(/case[- ]by[- ]case/i);
  });

  it("says the same in the questions", () => {
    const said = faqSections.flatMap((s) => s.items).find((i) => i.q === "What is your return policy?")!.a;
    expect(said).toContain(`we offer ${RETURN_OFFERS}.`);
    expect(said).not.toMatch(/case[- ]by[- ]case/i);
  });
});
