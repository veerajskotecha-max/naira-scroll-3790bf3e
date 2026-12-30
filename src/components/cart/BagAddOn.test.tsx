import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { addOnEffect } from "@/lib/promo";
import { OFFER_WORDS } from "@/lib/theOffer";
import BagAddOn from "./BagAddOn";

afterEach(cleanup);

const chain: JewelPiece = {
  handle: "toggle-link-chain",
  name: "Toggle Link Chain",
  category: "Necklaces",
  sku: "",
  number: "",
  price: 999,
  priceLabel: "₹999",
  variantId: "gid://shopify/ProductVariant/1",
  availableForSale: true,
  image: "https://cdn.shopify.com/a.jpg",
  blurb: "",
  materials: "",
};
const row = (bag: { subtotal: number; totalItems: number }, rate: number, over: Partial<Parameters<typeof BagAddOn>[0]> = {}) => {
  const onAdd = vi.fn();
  render(
    <MemoryRouter>
      <BagAddOn piece={chain} effect={addOnEffect(bag, chain.price)} rate={rate} totalItems={bag.totalItems} adding={false} disabled={false} onAdd={onAdd} onLeave={() => {}} {...over} />
    </MemoryRouter>,
  );
  return onAdd;
};
const text = () => document.querySelector("[data-bag-addon]")?.textContent ?? "";
const effect = () => document.querySelector("[data-addon-effect]")?.textContent;

/* One of every two pieces is free, the one that costs less (lib/theOffer). */
describe("BagAddOn: one piece that goes with the bag, one tap away", () => {
  it("says the step one more piece reaches and what it adds to this bag", () => {
    /* A ₹599 piece in the bag, and the chain at ₹999 with it: the ₹599 one is
       free then, and ₹999 is to pay, ₹400 more than before. */
    row({ subtotal: 599, totalItems: 1 }, 0);
    /* The heading is the offer's own sentence for the next piece: "Add one
       more: the lower-priced one is free". */
    expect(document.querySelector(".rn-addon__head")?.textContent).toBe(OFFER_WORDS.odd);
    expect(text()).toMatch(/Toggle Link Chain/);
    /* Whose figure it is, and no struck price beside it: "Adds ₹400" next
       to a struck ₹999 read as a sale price for the chain. */
    expect(effect()).toContain("Adds ₹400 to your total");
    expect(document.querySelector("[data-bag-addon] del")).toBeNull();
    /* On a short screen the heading is not drawn; what the bag then has rides
       after the figure: ₹599 off ₹1,598 is 37%. */
    expect(document.querySelector(".rn-addon__rate")?.textContent?.trim()).toBe("· 37% off your bag");
  });

  it("says that the total stays the same when the piece is the free one, and names no sum", () => {
    /* One dear piece, and the chain costs less, so it is the free one:
       ₹12,000 to pay with it as without it. */
    row({ subtotal: 12000, totalItems: 1 }, 0);
    expect(effect()).toBe("Your total stays the same");
    expect(text()).not.toMatch(/₹|Adds|drops/);
  });

  it("adds on a tap, and waits while the bag is busy", () => {
    const onAdd = row({ subtotal: 1049, totalItems: 1 }, 0);
    fireEvent.click(screen.getByRole("button", { name: "Add Toggle Link Chain to bag" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    cleanup();
    row({ subtotal: 1049, totalItems: 1 }, 0, { disabled: true });
    expect((screen.getByRole("button", { name: "Add Toggle Link Chain to bag" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("opens the piece's own page from its photo and name", () => {
    row({ subtotal: 1049, totalItems: 1 }, 0);
    expect(screen.getByRole("link", { name: "Toggle Link Chain" }).getAttribute("href")).toBe("/jewellery/toggle-link-chain");
  });
});
