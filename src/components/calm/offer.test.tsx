import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { freeCount, OFFER_WORDS, offerNext, offerNow } from "@/lib/theOffer";
import Bag from "./Bag";
import Line from "./Line";
import Tickets from "./Tickets";
import Offers from "./Trust";
import type { Cart, Line as Row, Piece } from "./types";
import { useAdding } from "./useAdding";
import Wear from "./Wear";

/*
  What a shopper reads and pays with the shop's offers, in the parts of the calm
  look that say them or count with them. The amounts are worked out here, not by
  the functions that draw them: of the pieces the dearer half is paid, with an
  odd number the one in the middle too. Nothing reaches Shopify: the bag is a
  list in this file.
*/
const toPay = (pieces: { price: number }[]) =>
  pieces
    .map((p) => p.price)
    .sort((a, b) => b - a)
    .slice(0, Math.ceil(pieces.length / 2))
    .reduce((n, price) => n + price, 0);
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
/** The words of the offers before this one. */
const ENDED = /Buy 2\W*(extra )?10%|Buy 3\W*(extra )?20%|from ₹4,000|NAIRA10|FRIENDS|off any 3|worth ₹999/i;

const piece = (handle: string, name: string, price: number, more: Partial<Piece> = {}): Piece => ({
  handle, key: handle, name, price, variantId: `gid://shopify/ProductVariant/${handle}`, place: "ear",
  her: { on: "", ar: 1.25, fx: 0.5, fy: 0.5, lay: { src: `/${handle}.webp`, at: [1, 1, 1, 1] } },
  whole: { src: `/${handle}.webp`, thumb: `/${handle}-small.webp`, ar: 1 },
  ...more,
});
const hoops = piece("woven-gold-hoops", "Woven Gold Hoops", 1499);
const bracelet = piece("prism-riviere-bracelet", "Prism Riviere Bracelet", 2399, { place: "hand" });
const necklace = piece("bold-nocturne-chain", "Bold Nocturne Necklace", 999, { place: "neck" });
const studs = piece("petal-flower-studs", "Petal Flower Studs", 4999);
const linesFor = (pieces: Piece[]): Row[] => pieces.map((p) => ({ piece: p, quantity: 1 }));
const sum = (pieces: Piece[]) => pieces.reduce((n, p) => n + p.price, 0);

const still = (lines: Row[]): Cart => ({ lines, add: vi.fn(), set: vi.fn(), remove: vi.fn() });
const inBag = (pieces: Piece[] | Row[], ideas: Piece[] = []) =>
  render(
    <MemoryRouter>
      <Bag open onClose={() => {}} cart={still("piece" in (pieces[0] ?? {}) ? (pieces as Row[]) : linesFor(pieces as Piece[]))} ideas={ideas} first={[]} chain={{ name: "Toggle Link Chain", photo: "/chain.webp" }} onOpen={() => {}} onAll={() => {}} onCheckout={async () => {}} />
    </MemoryRouter>,
  );
const one = (selector: string) => document.querySelector<HTMLElement>(selector);
const rows = (selector: string) => [...document.querySelectorAll(selector)].map((row) => [...row.children].map((cell) => cell.textContent?.trim()));
/** What an element says, without what is crossed out in it. */
const plain = (el: Element) => [...el.childNodes].filter((n) => n.nodeName !== "S").map((n) => n.textContent).join("").trim();
const struck = (el: Element) => el.querySelector("s")?.lastChild?.textContent ?? null;

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("the line below the head of every page", () => {
  it("names what every order gets, the offer first, and is read out once", () => {
    render(<Line />);
    const line = screen.getByRole("complementary");
    expect(line.querySelector("p")!.textContent).toBe(`${OFFER_WORDS.name}. 5% off prepaid orders. Free shipping.`);
    /* It is there twice, so that it can run through; neither is read out. */
    expect(rows(".ca-line ul")).toEqual([0, 1].map(() => [OFFER_WORDS.name, "5% off prepaid orders", "Free shipping"]));
    expect(line.querySelector("div")!.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("the two offers side by side", () => {
  it.each([0, 1, 2, 3])("with %i pieces in the bag", (pieces) => {
    render(<Offers pieces={pieces} />);
    expect(rows(".ca-offers > li")).toEqual([["On every piece", OFFER_WORDS.name], [`From ${inr(CHAIN_GIFT.minimum)}`, "Free chain"]]);
    /* What she has stands over a line. */
    expect([...document.querySelectorAll(".ca-offers > li")].map((li) => li.hasAttribute("data-now"))).toEqual([pieces > 1, false]);
  });
});

describe("the tickets on the page of a piece", () => {
  it("say what two and four like it come to, what that saves, and when the chain is free", () => {
    render(<Tickets price={2299} />);
    const cells = (ticket: Element) => [ticket.firstElementChild!, ...ticket.lastElementChild!.children].map((cell) => cell.textContent).join(" | ");
    expect([...document.querySelectorAll(".ca-ticket")].map(cells)).toEqual([
      `Buy 1 get 1 | Save up to ₹2,299 | 2 pieces for ₹2,299 | ${OFFER_WORDS.two} | + 5% off prepaid orders`,
      `Buy 2 get 2 | Save up to ₹4,598 | 4 pieces for ₹4,598 | ${OFFER_WORDS.four} | + 5% off prepaid orders`,
      `Free chain | Worth ${inr(CHAIN_GIFT.worth)} | Free Toggle Link Chain | It comes by itself with orders of ${inr(CHAIN_GIFT.minimum)} or more. | + 5% off prepaid orders`,
    ]);
  });

  it("are not there without a price", () => {
    render(<Tickets price={0} />);
    expect(one("[data-tickets]")).toBeNull();
  });
});

describe("the bag", () => {
  const goals = () =>
    [...document.querySelectorAll(".ca-gains > li")].map((li) => ({ say: li.querySelector("b")!.textContent!.trim(), got: !!li.querySelector("svg"), bar: [...li.querySelectorAll<HTMLElement>("u")].map((part) => part.style.getPropertyValue("--to")) }));
  const foot = () => [...document.querySelectorAll(".ca-sum p")].map((row) => [plain(row.children[0]), plain(row.children[1])]);
  const paid = (total: number) => ["Pay online, 5% off", inr(Math.round(total * 0.95))];
  const prices = () => [...document.querySelectorAll(".ca-bag__rows .ca-price")].map((el) => [plain(el), struck(el)]);

  it("has a bar for the offer, a part for every two pieces, and one for the chain, by what is to pay", () => {
    const four = [hoops, bracelet, necklace, studs];
    const seen = [0, 1, 2, 3, 4].map((n) => {
      inBag(four.slice(0, n));
      const [offer, chain] = goals();
      cleanup();
      return { ...offer, chain: chain.bar[0], has: chain.got };
    });
    expect(seen).toEqual([
      { say: OFFER_WORDS.name, got: false, bar: ["0"], chain: "0", has: false },
      { say: OFFER_WORDS.name, got: false, bar: ["0.5"], chain: String(1499 / 5000), has: false },
      { say: "1 piece free", got: true, bar: ["1"], chain: String(2399 / 5000), has: false },
      { say: "1 piece free", got: false, bar: ["1", "0.5"], chain: String((2399 + 1499) / 5000), has: false },
      { say: "2 pieces free", got: true, bar: ["1", "1"], chain: "1", has: true },
    ]);
  });

  it("leaves one piece at its own price, and puts first beside it what the second would be for nothing", () => {
    inBag([hoops], [bracelet, necklace, studs]);
    expect(foot()).toEqual([["Total", inr(1499)], paid(1499)]);
    expect(one(".ca-next h3")!.textContent).toBe(offerNext(1, 1499));
    const beside = within(one(".ca-next")!).getAllByRole("link").map((a) => a.getAttribute("aria-label"));
    /* A dearer one is paid, and the first is free then: it adds the difference. */
    expect(beside).toEqual([`Open ${necklace.name}, free instead of ₹999`, `Open ${bracelet.name}, adds ₹900 to your total`, `Open ${studs.name}, adds ₹3,500 to your total`]);
  });

  it.each([
    ["two", [hoops, bracelet]],
    ["three", [hoops, bracelet, necklace]],
    ["four", [hoops, bracelet, necklace, studs]],
  ])("of %s: the cheaper ones free in their rows, and what that takes off on a line of its own", (_say, pieces) => {
    inBag(pieces);
    const goods = sum(pieces);
    expect(foot()).toEqual([[OFFER_WORDS.name, `−${inr(goods - toPay(pieces))}`], ["Total", inr(toPay(pieces))], paid(toPay(pieces))]);
    expect(struck(one(".ca-sum__total")!.children[1])).toBe(inr(goods));
    const free = [...pieces].sort((a, b) => a.price - b.price).slice(0, freeCount(pieces.length));
    expect(prices().slice(0, pieces.length)).toEqual(pieces.map((p) => (free.includes(p) ? ["Free", inr(p.price)] : [inr(p.price), null])));
  });

  it("reads like this in rupees", () => {
    inBag([hoops, bracelet]);
    /* Of ₹1,499 and ₹2,399 the first is free. */
    expect(foot()).toEqual([[OFFER_WORDS.name, "−₹1,499"], ["Total", "₹2,399"], ["Pay online, 5% off", "₹2,279"]]);
  });

  it("says of several of one piece how many are free, and asks the price of the others", () => {
    inBag([{ piece: hoops, quantity: 3 }]);
    expect(one(".ca-bag__free")!.textContent).toBe("1 of 3 free");
    expect(prices()).toEqual([[inr(2 * 1499), null]]);
    expect(foot()[1]).toEqual(["Total", inr(2 * 1499)]);
    cleanup();
    inBag([{ piece: hoops, quantity: 2 }]);
    expect(foot()[1]).toEqual(["Total", inr(1499)]);
  });

  /* A cheaper third piece would take the place of the free one, and her total
     would go up by that one's price: none like that is put before her. */
  it("with two in it shows only pieces that add just their own price", () => {
    inBag([hoops, bracelet], [necklace, studs]);
    expect(one(".ca-next h3")!.textContent).toBe(`Free chain from ${inr(CHAIN_GIFT.minimum)}`);
    expect(within(one(".ca-next")!).getAllByRole("link").map((a) => a.getAttribute("aria-label"))).toEqual([`Open ${studs.name}, adds ₹4,999 to your total`]);
  });

  it("lays the free chain in once the total is there, and asks for nothing more", () => {
    const pieces = [hoops, bracelet, necklace, studs];
    inBag(pieces, [piece("more", "More", 5999)]);
    const last = [...document.querySelectorAll(".ca-bag__rows > li")].pop()!;
    expect(last.querySelector("b")!.textContent).toBe("Toggle Link Chain");
    expect([plain(last.querySelector(".ca-price")!), struck(last.querySelector(".ca-price")!)]).toEqual(["Free", inr(CHAIN_GIFT.worth)]);
    expect(one(".ca-next")).toBeNull();
    cleanup();
    /* ₹4,999 to pay is not enough. */
    inBag([studs, { ...studs, handle: "again", name: "Again" }]);
    expect(document.querySelectorAll(".ca-bag__rows > li")).toHaveLength(2);
  });

  it.each(["BUY2", "BUY3", "NAIRA10", "FRIENDSANDFAMILY"])("takes nothing off for a kept %s, and does not name it", (code) => {
    localStorage.setItem("naira-promo-code", code);
    inBag([hoops]);
    expect(foot()).toEqual([["Total", inr(1499)], paid(1499)]);
    expect(document.body.textContent).not.toContain(code);
    expect(document.body.textContent).not.toMatch(ENDED);
    cleanup();
    inBag([hoops, bracelet]);
    expect(foot()[1]).toEqual(["Total", inr(2399)]);
  });

  it("names the offers over an empty bag too, with nothing filled in", () => {
    inBag([]);
    expect(goals()).toEqual([
      { say: OFFER_WORDS.name, got: false, bar: ["0"] },
      { say: `Free chain from ${inr(CHAIN_GIFT.minimum)}`, got: false, bar: ["0"] },
    ]);
    expect(one(".ca-sum")).toBeNull();
  });
});

describe("the note after a piece has gone into the bag from a list", () => {
  const List = ({ pieces }: { pieces: Piece[] }) => {
    const [lines, setLines] = useState<Row[]>([]);
    const cart: Cart = { lines, add: (more) => setLines((now) => [...now, ...linesFor(more)]), set: () => {}, remove: () => {} };
    const { add, over } = useAdding({ cart, bag: false, onBag: () => {}, onOpen: () => {} });
    return (
      <>
        {pieces.map((p) => (
          <button key={p.handle} type="button" onClick={() => add(p)}>
            {p.name}
          </button>
        ))}
        {over}
      </>
    );
  };
  it("says what one more makes of it, then what the offer has made of them", () => {
    render(
      <MemoryRouter>
        <List pieces={[hoops, bracelet, necklace]} />
      </MemoryRouter>,
    );
    const said = () => rows(".ca-news[data-on] p");
    expect(said()).toEqual([]);
    /* The next one is free up to the price of the cheapest that is paid. */
    [offerNext(1, 1499), `${offerNow(2)}. Free chain from ${inr(CHAIN_GIFT.minimum)}`, offerNext(3, 1499)].forEach((say, i) => {
      fireEvent.click(screen.getByRole("button", { name: [hoops, bracelet, necklace][i].name }));
      expect(said()).toEqual([["Added to your bag", say]]);
    });
  });
});

describe("the try-on: what she has on, added together", () => {
  const model = { photo: { src: "/her.webp", at: [0, 0, 40, 60] as [number, number, number, number] }, hand: { src: "/hand.webp", at: [0, 0, 1, 1] as [number, number, number, number] } };
  const wear = (bag: Piece[]) =>
    render(<Wear piece={hoops} model={model} mates={{ hand: [{ key: bracelet.handle, tie: 2, piece: bracelet, whole: bracelet, picks: [] }] }} like={[]} bag={linesFor(bag)} onAdd={() => {}} onBag={() => {}} onOpen={() => {}} />);
  const total = () => {
    const [say, amount] = [...document.querySelectorAll<HTMLElement>(".ca-sum__total > span")];
    return { say: say.firstChild!.textContent, offers: [...say.querySelectorAll("small")].map((el) => el.textContent), was: amount.querySelector("s")?.textContent ?? null, now: plain(amount) };
  };

  it("with nothing in the bag yet: the two together, the cheaper one free", () => {
    wear([]);
    expect(total()).toEqual({ say: "Together", offers: [offerNow(2)], was: inr(3898), now: inr(2399) });
    expect(screen.getByRole("button", { name: "Add both to bag" })).toBeTruthy();
  });

  /* Which one is free goes by all that is in the bag then: so it is the whole bag that is counted. */
  it("beside what is in her bag: what all of it comes to", () => {
    for (const bag of [[necklace], [studs], [necklace, studs]]) {
      wear(bag);
      const all = [...bag, hoops, bracelet];
      expect(total()).toEqual({ say: "With your bag", offers: [offerNow(all.length), ...(toPay(all) >= CHAIN_GIFT.minimum ? ["Free chain"] : [])], was: inr(sum(all)), now: inr(toPay(all)) });
      cleanup();
    }
  });

  it("one piece by itself has its own price and no word of the offer", async () => {
    wear([]);
    await act(async () => void fireEvent.click(within(one(".ca-lines")!).getByRole("checkbox", { name: /Prism Riviere Bracelet/, checked: true })));
    expect(total()).toEqual({ say: "Total", offers: [], was: null, now: inr(1499) });
  });
});
