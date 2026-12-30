import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JewelPiece } from "@/data/jewellery";
import { OFFER_WORDS } from "@/lib/theOffer";
import { RETURNS } from "@/lib/trust";
import PdpAssurances from "./PdpAssurances";
import PdpBundle from "./PdpBundle";
import PdpOfferTracker from "./PdpOfferTracker";
import PdpTrust from "./PdpTrust";

const cart = vi.hoisted(() => ({
  items: [] as Array<{ price: number; quantity: number }>,
  totalItems: 0,
  subtotal: 0,
  isLoading: false,
  setDrawerOpen: vi.fn(),
  addItem: vi.fn<(line: { id: string }) => Promise<string>>(async () => "line"),
}));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => cart }));
/* The bag holds one piece at each of these prices. */
const holds = (...prices: number[]) => {
  cart.items = prices.map((price) => ({ price, quantity: 1 }));
  cart.totalItems = prices.length;
  cart.subtotal = prices.reduce((sum, price) => sum + price, 0);
};

beforeEach(() => {
  holds();
  cart.isLoading = false;
  cart.setDrawerOpen.mockClear();
  cart.addItem.mockClear();
  localStorage.clear();
});
afterEach(cleanup);

const piece = (over: Partial<JewelPiece>): JewelPiece => ({
  handle: "piece",
  name: "Piece",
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
  ...over,
});
const chain = piece({ handle: "toggle-link-chain", name: "Toggle Link Chain", price: 1799, priceLabel: "₹1,799" });
const bracelet = piece({ handle: "ribbon-bead-bracelet", name: "Ribbon Bead Bracelet", category: "Bracelets", price: 1599, priceLabel: "₹1,599", variantId: "gid://shopify/ProductVariant/2" });
const huggies = piece({ handle: "brushed-gold-huggies", name: "Brushed Gold Huggies", category: "Earrings", price: 1299, priceLabel: "₹1,299", variantId: "gid://shopify/ProductVariant/3" });
const sized = piece({
  handle: "baguette-eternity-band",
  name: "Baguette Eternity Band",
  category: "Rings",
  price: 1599,
  priceLabel: "₹1,599",
  options: [{ name: "Size", values: ["6", "7"] }],
  variants: [
    { id: "gid://shopify/ProductVariant/6", title: "6", availableForSale: true, price: 1599, options: { Size: "6" } },
    { id: "gid://shopify/ProductVariant/7", title: "7", availableForSale: true, price: 1599, options: { Size: "7" } },
  ],
});
const anchor = {
  name: "Woven Gold Hoops",
  image: "https://cdn.shopify.com/hoops.jpg",
  price: 1899,
  line: { id: "woven-gold-hoops", variantId: "gid://shopify/ProductVariant/9", name: "Woven Gold Hoops", price: 1899, priceLabel: "₹1,899", currencyCode: "INR", image: "" },
};
const bundle = (pieces: JewelPiece[] = [chain, bracelet, sized], more: { anchorInBag?: boolean; anchorNoun?: string } = {}) =>
  render(
    <MemoryRouter>
      <PdpBundle title="Complete the look" anchor={anchor} pieces={pieces} hrefFor={(handle) => `/jewellery/${handle}`} {...more} />
    </MemoryRouter>,
  );
const sum = () => document.querySelector(".rn-bundle__sum")?.textContent ?? "";
const addButton = () => document.querySelector("[data-bundle-add]") as HTMLButtonElement;

describe("PdpAssurances: three quick benefits, ticked", () => {
  it("lists what it is given, in order, and skips what a piece does not have", () => {
    render(<PdpAssurances items={["Anti-tarnish", "Skin-friendly", "PVD 18K gold coated", false]} />);
    expect([...document.querySelectorAll(".rn-sure li")].map((li) => li.textContent)).toEqual(["Anti-tarnish", "Skin-friendly", "PVD 18K gold coated"]);
    expect(document.querySelectorAll(".rn-sure svg[aria-hidden='true']")).toHaveLength(3);
  });

  it("draws nothing for a piece with none", () => {
    const { container } = render(<PdpAssurances items={[false, null, undefined]} />);
    expect(container.innerHTML).toBe("");
  });

  it("keeps three short ones for one line, and lays four out two to a row", () => {
    render(<PdpAssurances items={["Anti-tarnish", "Skin-friendly", "PVD 18K gold coated"]} />);
    expect(document.querySelector(".rn-sure")?.hasAttribute("data-row")).toBe(true);
    cleanup();
    /* A fourth, wrapped freely, was left alone under a row of three. */
    render(<PdpAssurances items={["Anti-tarnish", "Skin-friendly", "PVD 18K gold coated", "Zircone stone"]} />);
    expect(document.querySelector(".rn-sure")?.hasAttribute("data-row")).toBe(false);
  });

  it("names the list for what it holds, not as a claim", () => {
    render(<PdpAssurances items={["Anti-tarnish"]} />);
    expect(document.querySelector(".rn-sure")?.getAttribute("aria-label")).toBe("Materials and finish");
  });
});

describe("PdpTrust: what the shop already promises, under the buttons", () => {
  it("says four things and shows the ways to pay", () => {
    render(<PdpTrust />);
    expect([...document.querySelectorAll(".rn-trust b")].map((b) => b.textContent)).toEqual(["Free shipping", "Easy 7 day", "3-year assurance", "COD available"]);
    /* The marks alone: cash on delivery is the grid's fourth line, said once. */
    expect(document.querySelector(".rn-pay")?.textContent).toBe("Pay by UPI, Visa or Mastercard.");
    expect(document.querySelector("[data-upi-badges]")).not.toBeNull();
    expect(document.querySelector("[data-mark='visa']")).not.toBeNull();
    expect(document.querySelector("[data-mark='mastercard']")).not.toBeNull();
  });

  it("ends the pay marks' row with the way to ask a question, when given one", () => {
    render(<PdpTrust questionHref="https://wa.me/910000000000?text=Hi" />);
    const ask = document.querySelector(".rn-pay [data-ask]") as HTMLAnchorElement;
    expect(ask.textContent).toBe("Questions? WhatsApp us");
    expect(ask.getAttribute("href")).toBe("https://wa.me/910000000000?text=Hi");
    expect(ask.getAttribute("target")).toBe("_blank");
    expect(ask.getAttribute("rel")).toBe("noopener noreferrer");
    cleanup();
    render(<PdpTrust />);
    expect(document.querySelector("[data-ask]")).toBeNull();
  });

  it("leaves the ways to pay out for a piece reserved on WhatsApp", () => {
    render(<PdpTrust reserved />);
    expect([...document.querySelectorAll(".rn-trust b")].map((b) => b.textContent)).toEqual(["Free shipping", "Easy 7 day", "3-year assurance"]);
    expect(document.querySelector(".rn-pay")).toBeNull();
  });

  it("makes no claim of numbers, stock or time", () => {
    const { container } = render(<PdpTrust />);
    expect(container.textContent).not.toMatch(/\bleft\b|sold|viewing|hurry|only \d|today only|minutes/i);
  });

  it("says what may come back, and paying in cash, in the words of every other page", () => {
    render(<PdpTrust />);
    const said = [...document.querySelectorAll(".rn-trust li")].map((li) => li.textContent);
    expect([...document.querySelectorAll(".rn-trust li")].map((li) => [...li.querySelectorAll("b, span > span")].map((e) => e.textContent).join(" "))).toContain(RETURNS);
    /* The pincode rules refuse cash on delivery in some regions. */
    expect(said).toContain("COD availableOn most pincodes");
    expect(said.join(" ")).not.toMatch(/eligible|cash on delivery/i);
  });
});

/* The product page's tickets, in the figures of this piece; what the bag holds
   does not change them (theOffer.test.ts has the sums). */
describe("PdpOfferTracker: the offers beside a bracelet", () => {
  it.each([[[]], [[1899]], [[1899, 1799, 1599]]])("are the shop's three tickets with %j in the bag", (inBag) => {
    holds(...inBag);
    render(<PdpOfferTracker price={2299} />);
    const tickets = within(screen.getByRole("region", { name: "Offers" })).getAllByRole("listitem");
    expect(tickets.map((ticket) => ticket.querySelector("h3")?.textContent)).toEqual(["2 pieces for ₹2,299", "4 pieces for ₹4,598", "Free Toggle Link Chain"]);
  });

  /* A pre-order is reserved on WhatsApp, outside the bag. */
  it("promises a pre-order nothing", () => {
    render(<PdpOfferTracker price={2299} preorder />);
    expect(document.querySelector("[data-offer-ladder]")?.textContent).toBe("This offer is for in-stock pieces, not pre-orders.");
    expect(document.querySelector("[data-tickets]")).toBeNull();
  });
});

/* One of every two pieces is free, always the ones that cost least. */
describe("PdpBundle: complete the look, ticked and totalled", () => {
  const label = () => document.querySelector("[data-bundle-label]")?.textContent;
  const nudge = () => document.querySelector("[data-bundle-nudge]")?.textContent;
  const tick = (name: RegExp) => fireEvent.click(screen.getByRole("checkbox", { name }));

  it("starts with the best match ticked and totals the two by the bag's arithmetic", () => {
    bundle();
    const boxes = screen.getAllByRole("checkbox") as HTMLInputElement[];
    expect(boxes.map((box) => box.checked)).toEqual([true, false]);
    /* 1,899 + 1,799 = 3,698, and the 1,799 is free: 1,899 to pay. */
    expect(sum()).toMatch(/₹1,899was ₹3,698/);
    expect(sum()).toMatch(/You save ₹1,799/);
    expect(addButton().textContent).toBe("Add 2 pieces₹1,899");
    expect(document.querySelector(".rn-panel__head")?.textContent).toBe("Complete the look1 piece free");
    /* A third is one to pay for, so nothing is said of it. */
    expect(nudge()).toBeUndefined();
  });

  it("re-totals as pieces are ticked and unticked, and its gold label follows the ticks", () => {
    bundle([chain, bracelet, huggies]);
    tick(/Ribbon Bead Bracelet/);
    /* 1,899 + 1,799 + 1,599 = 5,297. One of three is free, the 1,599: 3,698 to pay. */
    expect(sum()).toMatch(/₹3,698was ₹5,297/);
    expect(sum()).toMatch(/You save ₹1,599/);
    expect(addButton().textContent).toBe("Add 3 pieces₹3,698");
    expect(label()).toBe("1 piece free");
    /* One more tick is the next free one, and the panel says so. */
    expect(nudge()).toBe(`${OFFER_WORDS.odd}.`);
    tick(/Brushed Gold Huggies/);
    /* With 1,299 more it is 6,596. Two of four are free, 1,599 + 1,299 = 2,898: still 3,698 to pay. */
    expect(sum()).toMatch(/₹3,698was ₹6,596/);
    expect(sum()).toMatch(/You save ₹2,898/);
    expect(addButton().textContent).toBe("Add 4 pieces₹3,698");
    /* "2 pieces · 10% off" over a sum at the next step's rate was the stale label the reviews found. */
    expect(label()).toBe("2 pieces free");
    expect(nudge()).toBeUndefined();
    for (const name of [/Brushed Gold Huggies/, /Ribbon Bead Bracelet/, /Toggle Link Chain/]) tick(name);
    expect(sum()).toBe("Tick a piece to add it with this one.");
    expect(label()).toBe(OFFER_WORDS.name);
    expect(addButton().disabled).toBe(true);
    expect(addButton().textContent).toBe("Add together");
  });

  it("lists only the pieces one tap can add: one that needs a size is left out", () => {
    bundle();
    expect(document.querySelectorAll("[data-bundle-piece]")).toHaveLength(2);
    expect(document.querySelector('[data-bundle-piece="baguette-eternity-band"]')).toBeNull();
    expect(screen.queryByRole("link", { name: /Choose/ })).toBeNull();
  });

  it("names one piece in each row, not its category", () => {
    bundle();
    const notes = [...document.querySelectorAll("[data-bundle-piece] .rn-bundle__note")].map((note) => note.textContent);
    expect(notes).toEqual(["Necklace", "Bracelet"]);
  });

  it("says what the pieces add to a bag that already holds some, as a change in its total", () => {
    holds(4299);
    bundle();
    /* Three pieces with the 4,299, and the 1,799 is free: 4,299 + 1,899 = 6,198 to pay,
       less the 4,299 there: adds 1,899, saves 1,799. */
    expect(document.querySelector("[data-bundle-total]")?.textContent).toBe("Adds₹1,899to your total");
    expect(sum()).toMatch(/You save ₹1,799/);
    /* No struck price beside it, and no figure in the button: here it is not
       a price for these pieces. */
    expect(document.querySelector("[data-bundle-total] del")).toBeNull();
    expect(addButton().textContent).toBe("Add 2 pieces");
    expect(label()).toBe("1 piece free");
    /* The bag's piece counts: one more tick makes four. */
    expect(nudge()).toBe(`${OFFER_WORDS.odd}.`);
  });

  it("adds this piece and each ticked piece, in order, and opens the bag at the tap", async () => {
    bundle();
    fireEvent.click(screen.getByRole("checkbox", { name: /Ribbon Bead Bracelet/ }));
    await act(async () => void fireEvent.click(addButton()));
    expect(cart.setDrawerOpen).toHaveBeenCalledWith(true);
    expect(cart.addItem.mock.calls.map(([line]) => line.id)).toEqual(["woven-gold-hoops", "toggle-link-chain", "ribbon-bead-bracelet"]);
    expect(cart.addItem.mock.calls[0][0]).toBe(anchor.line);
  });

  it("does not add this piece a second time once the bag holds it", async () => {
    /* The bag: the hoops themselves (1,899). */
    holds(1899);
    bundle([chain, bracelet], { anchorInBag: true });
    expect(document.querySelector("[data-bundle-anchor]")?.textContent).toMatch(/Woven Gold HoopsIn your bag/);
    /* The total is for the ticked pieces alone. With the bracelet too there are three, and
       the 1,599 is free: 1,899 + 1,799 to pay, less the 1,899 there. */
    tick(/Ribbon Bead Bracelet/);
    expect(document.querySelector("[data-bundle-total]")?.textContent).toBe("Adds₹1,799to your total");
    expect(addButton().textContent).toBe("Add 2 pieces");
    tick(/Ribbon Bead Bracelet/);
    /* The chain alone is the free one of two, and nothing is added. */
    expect(document.querySelector("[data-bundle-total]")?.textContent).toBe("Your total stays the same");
    expect(sum()).toMatch(/You save ₹1,799/);
    expect(addButton().textContent).toBe("Add 1 piece");
    await act(async () => void fireEvent.click(addButton()));
    expect(cart.addItem.mock.calls.map(([line]) => line.id)).toEqual(["toggle-link-chain"]);
  });

  it("calls a piece sold as a set a set", () => {
    bundle([chain], { anchorNoun: "This set" });
    expect(document.querySelector("[data-bundle-anchor] .rn-bundle__note")?.textContent).toBe("This set");
  });

  it("adds nothing until its own button is pressed", () => {
    bundle();
    fireEvent.click(screen.getByRole("checkbox", { name: /Ribbon Bead Bracelet/ }));
    expect(cart.addItem).not.toHaveBeenCalled();
    expect(cart.setDrawerOpen).not.toHaveBeenCalled();
  });

  it("draws nothing when no pairing can be added in one tap", () => {
    const { container } = bundle([sized]);
    expect(container.innerHTML).toBe("");
  });
});
