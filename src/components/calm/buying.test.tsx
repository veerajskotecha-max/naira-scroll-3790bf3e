import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import Bag from "./Bag";
import { Price } from "./bits";
import Page from "./Page";
import { rupees, sumOf } from "./sums";
import type { Cart, Line, Piece } from "./types";
import type { Model } from "./Wear";

/*
  Buying on the page of a piece (the owner, 30 Dec 2026): one button, it always
  adds, and that is seen; the piece is in stock; the offers as tickets, in rupees
  of this piece; and in the bag what it would have cost, and the amount on the button.
*/
const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
type Listed = Piece & { page: string };
const list = JSON.parse(read("src/data/calm/index.json")) as { pieces: Listed[]; model: Model };
const piece = (handle: string): Listed => {
  const p = list.pieces.find((x) => x.handle === handle)!;
  return { ...p, ...JSON.parse(read(`public/assets/j/d/${p.page}.json`)).pieces[handle], out: false };
};
const none = () => {};

const open = (p: Piece, lines: Line[] = []) => {
  const cart: Cart = { lines, add: vi.fn(), set: vi.fn(), remove: vi.fn() };
  const onBag = vi.fn();
  const view = render(
    <MemoryRouter>
      <Page piece={p} family={[p]} model={list.model} kin={{} as never} find={() => undefined} cart={cart} asks={{ href: "#", number: "" }} said={[]} more={[]} ways={{ of: ["All"], onPick: none } as never} up={none} onColour={none} onOpen={none} onMenu={none} onFind={none} onHome={none} onBag={onBag} />
    </MemoryRouter>,
  );
  return { cart, onBag, ...view, buttons: () => [...document.querySelectorAll<HTMLButtonElement>(".ca-first__foot .ca-buy, .ca-dock .ca-buy")] };
};

beforeEach(() => {
  vi.useFakeTimers();
  const eye = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
  vi.stubGlobal("IntersectionObserver", eye);
  vi.stubGlobal("ResizeObserver", eye);
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  HTMLImageElement.prototype.decode = () => Promise.resolve();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the one button of the page", () => {
  it("adds, here and in the bar at the foot, and nothing else buys", () => {
    const { buttons } = open(piece("fine-tennis-bracelet"));
    expect(buttons().map((b) => b.textContent)).toEqual(["Add to bag", "Add to bag"]);
    expect(document.body.textContent).not.toMatch(/buy now|view (your )?bag/i);
  });

  it("puts the piece in once however often it is tapped, says so, and then opens the bag", () => {
    const p = piece("fine-tennis-bracelet");
    const { buttons, cart, onBag } = open(p);
    act(() => void fireEvent.click(buttons()[0]));
    act(() => void fireEvent.click(buttons()[0]));
    expect(cart.add).toHaveBeenCalledTimes(1);
    expect(cart.add).toHaveBeenCalledWith([expect.objectContaining({ handle: p.handle })]);
    expect(buttons()[0]).toHaveAttribute("data-done");
    expect(buttons()[0].textContent).toBe("Add to bagAdded to bag");
    expect(document.querySelector(".ca-flight .ca-cut")).not.toBeNull();
    expect(onBag).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1000));
    expect(document.querySelector(".ca-flight")).toBeNull();
    expect(onBag).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(1000));
    expect(buttons()[0].textContent).toBe("Add to bag");
  });

  it("adds one more of a piece that is in the bag already", () => {
    const p = piece("fine-tennis-bracelet");
    const { buttons, cart } = open(p, [{ piece: p, quantity: 2 }]);
    expect(buttons()[0].textContent).toBe("Add to bag");
    act(() => void fireEvent.click(buttons()[0]));
    expect(cart.add).not.toHaveBeenCalled();
    expect(cart.set).toHaveBeenCalledWith(p.handle, 3);
  });

  it("asks for the size of a ring in words where the sizes stand, and adds nothing before", () => {
    const { buttons, cart } = open(piece("watch-link-ring"));
    expect(buttons()[0].textContent).toBe("Add to bag");
    expect(screen.queryByRole("alert")).toBeNull();
    act(() => void fireEvent.click(buttons()[1]));
    expect(cart.add).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Choose your size");
    const sizes = within(screen.getByRole("radiogroup", { name: /size/i })).getAllByRole("radio").filter((b) => !(b as HTMLButtonElement).disabled);
    act(() => void fireEvent.click(sizes[0]));
    expect(screen.queryByRole("alert")).toBeNull();
    act(() => void fireEvent.click(buttons()[0]));
    expect(cart.add).toHaveBeenCalledTimes(1);
  });
});

describe("what is said around it", () => {
  it("is in stock where it can be bought, and only there", () => {
    open(piece("fine-tennis-bracelet"));
    expect(document.querySelector(".ca-when")!.textContent).toMatch(/^In stockFree delivery/);
    cleanup();
    open({ ...piece("fine-tennis-bracelet"), out: true });
    expect(document.body.textContent).not.toMatch(/in stock/i);
  });

  it("is what two and four of it come to, as the bag counts them, and when the chain is free", () => {
    const p = piece("fine-tennis-bracelet");
    open(p);
    const tickets = within(screen.getByRole("region", { name: "Offers" })).getAllByRole("listitem").map((ticket) => ticket.textContent);
    expect(tickets).toHaveLength(3);
    [2, 4].forEach((n, i) => expect(tickets[i]).toContain(`${n} pieces for ${rupees(sumOf([{ price: p.price, quantity: n }]).total)}`));
    expect(tickets[2]).toContain(`orders of ${rupees(CHAIN_GIFT.minimum)} or more`);
    cleanup();
    open({ ...p, out: true });
    expect(screen.queryByRole("region", { name: "Offers" })).toBeNull();
  });
});

describe("the foot of the bag", () => {
  const foot = (lines: Line[]) => {
    const cart: Cart = { lines, add: none, set: none, remove: none };
    render(
      <MemoryRouter>
        <Bag open onClose={none} cart={cart} ideas={[]} first={[]} chain={{ name: "Toggle Link Chain", photo: "" }} onOpen={none} onAll={none} onCheckout={() => Promise.resolve()} />
      </MemoryRouter>,
    );
    const total = document.querySelector(".ca-sum__total")!;
    return { was: total.querySelector("s")?.lastChild?.textContent, total: total.lastElementChild!.lastChild!.textContent, button: document.querySelector(".ca-bag footer .ca-buy")!.textContent };
  };

  it("crosses out what the pieces come to without the offer, and names the amount on the button", () => {
    const p = { ...piece("fine-tennis-bracelet"), price: 1000 };
    /* Two of it: one is free. */
    expect(foot([{ piece: p, quantity: 2 }])).toEqual({ was: "₹2,000", total: "₹1,000", button: "Checkout · ₹1,000" });
  });

  it("crosses out nothing where nothing is saved, also when Shopify holds a higher price", () => {
    expect(foot([{ piece: { ...piece("fine-tennis-bracelet"), price: 1000, was: 1400 }, quantity: 1 }])).toEqual({ was: undefined, total: "₹1,000", button: "Checkout · ₹1,000" });
  });
});

describe("the price of a piece", () => {
  it("is its MRP and says so, with nothing crossed out and no percentage, whatever Shopify holds", () => {
    const crossed = { ...piece("fine-tennis-bracelet"), price: 2299, was: 3299 };
    const { container } = render(<Price piece={crossed} />);
    expect(container.textContent).toBe("MRP ₹2,299");
    expect(container.querySelector("s")).toBeNull();
  });

  it("is a plain sum in the bag, where it stands for so many of it", () => {
    const { container } = render(<Price piece={{ ...piece("fine-tennis-bracelet"), price: 2299 }} many={2} />);
    expect(container.textContent).toBe("₹4,598");
  });
});
