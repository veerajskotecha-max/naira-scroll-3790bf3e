import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ACCEPTED_PROMO_CODES,
  PROMO_DISCOUNTS,
  RUNG_GRID_COLS,
  addOnEffect,
  addsEffect,
  applyPromoToCheckoutUrl,
  clearPromoCode,
  getPromoCode,
  ladderHeadline,
  QUANTITY_OFFERS,
  setPromoCode,
  TOP_QUANTITY_OFFER,
  discountedSubtotal,
  earnedQuantityOffer,
  pdpOfferStatus,
  pieceAtRung,
  itemsToQuantityOffer,
  nextQuantityOffer,
  quantityOfferProgress,
  resolveCartDiscount,
  rungPosition,
} from "./promo";
import { OFFER_WORDS, offerNext, offerNow, THE_OFFER } from "./theOffer";

/* The amounts here are worked out by a sum of their own and not by the
   functions they test: of the pieces, the dearer half is paid, with an odd
   number the one in the middle too. The offer itself is typed out in one
   place, theOffer.test.ts, and so are bags measured in Fastrr's window. */
const { code: OFFER, minQuantity: FROM } = THE_OFFER;
const sum = (prices: readonly number[]) => prices.reduce((total, price) => total + price, 0);
/** What a bag of these pieces costs. */
const costs = (prices: readonly number[]) => sum([...prices].sort((a, b) => b - a).slice(0, Math.ceil(prices.length / 2)));
const linesOf = (prices: readonly number[]) => prices.map((price) => ({ price }));
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
/** How much of a bag is free where nothing is known of its prices: so many of the pieces. */
const part = (pieces: number) => Math.floor(pieces / 2) / pieces;

const NONE = { code: null, rate: 0, automatic: false };
/** Every code of the offers before this one. */
const ENDED = ["BUY2", "BUY3", "BUY4", "NAIRA10", "FRIENDSANDFAMILY"];
const PRICES = [899, 1399, 1799, 1899, 2199, 2299, 2699, 3199, 3399, 4299, 4499, 4899];

/**
 * The bag's total and the total Fastrr charges both come from this resolver.
 * Every case here is a rupee amount a shopper would otherwise see quoted and
 * then not be given.
 */
describe("resolveCartDiscount", () => {
  it("gives nothing for an empty bag or a single piece", () => {
    expect(resolveCartDiscount({ totalItems: 0 })).toEqual(NONE);
    expect(resolveCartDiscount({ totalItems: 1 })).toEqual(NONE);
  });

  /* What is off is not free to drift: it must be what the live Shopify code
     takes off. A bag that is generous here and stingy there quotes the shopper
     a total Fastrr never charges. */
  it("gives the offer from the second piece on, without the shopper typing anything", () => {
    for (let totalItems = FROM; totalItems <= 9; totalItems++) expect(resolveCartDiscount({ totalItems })).toEqual({ code: OFFER, rate: part(totalItems), automatic: true });
  });

  it("takes off the pieces that cost least, one of every two, where it knows them", () => {
    for (const bag of [[2299, 899], [4899, 3199, 899], [1799, 1799], [899, 4899, 2299, 1399], [2299, 2299, 2299, 899, 899]]) {
      const off = sum(bag) - costs(bag);
      expect(resolveCartDiscount({ totalItems: bag.length, lines: linesOf(bag) })).toEqual({ code: OFFER, rate: off / sum(bag), off, automatic: true });
    }
    expect(resolveCartDiscount({ totalItems: 1, lines: linesOf([2299]) })).toEqual(NONE);
  });

  /* Buy 2, Buy 3, NAIRA10 and FRIENDSANDFAMILY ended when the one offer
     began (the owner, 29 Dec 2026). Shopify may still hold them; typed by
     hand or kept from an earlier visit, they are worth nothing in the bag and
     never reach Fastrr. Were one still accepted, a single piece would be
     quoted a price the shop no longer gives. */
  it("knows no code of an ended offer, at any count", () => {
    expect(ACCEPTED_PROMO_CODES).toEqual([OFFER]);
    for (const promoCode of [...ENDED, "buy-2", " friends-and-family ", "junk", ""]) {
      for (let totalItems = 0; totalItems <= 6; totalItems++) {
        expect(resolveCartDiscount({ totalItems, promoCode }), `${promoCode} on ${totalItems}`).toEqual(resolveCartDiscount({ totalItems }));
      }
    }
  });

  /* Only ONE code can reach Fastrr — comma-joining two was tested live and made
     it apply neither — so the resolver must return exactly one, never a pair. */
  it("returns a single code, never a combination, and the same one every time", () => {
    for (const promoCode of [null, OFFER, ...ENDED, "junk"]) {
      for (let totalItems = 0; totalItems <= 6; totalItems++) {
        const first = resolveCartDiscount({ totalItems, promoCode });
        expect(resolveCartDiscount({ totalItems, promoCode })).toEqual(first);
        expect([null, OFFER]).toContain(first.code);
        // A code never makes it more or less than what the bag has earned.
        expect(first.rate).toBe(resolveCartDiscount({ totalItems }).rate);
      }
    }
  });

  /* A shopper who types the offer's code gets exactly what the bag earned.
     She must see the code she entered, not be told the bag did it for her.
     The charge is identical either way. */
  it("names the offer's own code as typed when it was typed", () => {
    for (const totalItems of [FROM, 5]) expect(resolveCartDiscount({ totalItems, promoCode: OFFER })).toEqual({ code: OFFER, rate: part(totalItems), automatic: false });
  });

  /* Shopify holds the code to two or more pieces. Typed by hand into a bag of
     one, the bag must not quote a rate checkout refuses. */
  it("gives the typed code nothing below its own minimum", () => {
    for (let totalItems = 0; totalItems < FROM; totalItems++) expect(resolveCartDiscount({ totalItems, promoCode: OFFER })).toEqual(NONE);
  });

  it("tolerates the messy casing and punctuation mobile autofill produces", () => {
    const messy = ` ${OFFER.slice(0, 2).toLowerCase()}-${OFFER.slice(2).toLowerCase()} `;
    expect(resolveCartDiscount({ totalItems: FROM, promoCode: messy })).toEqual({ code: OFFER, rate: part(FROM), automatic: false });
  });
});

/* A code kept in the browser from before the offers ended. */
describe("the code kept from an earlier visit", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("is no code when its offer has ended: not shown, and not put on a checkout address", () => {
    for (const code of ENDED) {
      localStorage.setItem("naira-promo-code", code);
      expect(getPromoCode(), code).toBeNull();
      expect(applyPromoToCheckoutUrl("https://pay.test/checkouts/cn/T?key=K"), code).toBe("https://pay.test/checkouts/cn/T?key=K");
    }
  });

  it("is still read when it is the offer's own, and can be taken out", () => {
    setPromoCode(OFFER.toLowerCase());
    expect(getPromoCode()).toBe(OFFER);
    expect(new URL(applyPromoToCheckoutUrl("https://pay.test/checkouts/cn/T")).searchParams.get("discount")).toBe(OFFER);
    clearPromoCode();
    expect(getPromoCode()).toBeNull();
  });

  it("is no code when the browser blocks storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(getPromoCode()).toBeNull();
  });
});

describe("discountedSubtotal", () => {
  const bagCosts = (prices: number[]) => discountedSubtotal(sum(prices), resolveCartDiscount({ totalItems: prices.length, lines: linesOf(prices) }));

  it("is what the dearer half of the bag costs, to the rupee", () => {
    for (const price of PRICES) for (const other of PRICES) {
      expect(bagCosts([price, other])).toBe(Math.max(price, other));
      expect(bagCosts([price, other, other])).toBe(costs([price, other, other]));
      expect(bagCosts([price, price, other, other])).toBe(costs([price, price, other, other]));
    }
  });

  it("leaves one piece at its own price", () => {
    for (const price of PRICES) expect(bagCosts([price])).toBe(price);
  });

  it("reads like this in rupees", () => {
    expect(bagCosts([1799, 1799])).toBe(1799);
    expect(bagCosts([4299, 1799])).toBe(4299);
    expect(bagCosts([4299, 2699, 1799])).toBe(6998);
    expect(bagCosts([4299, 2699, 1799, 899])).toBe(6998);
  });

  /* Only the sum and the count are known: the pieces are taken to cost the same. */
  it("estimates a bag of which only the sum is known", () => {
    expect(discountedSubtotal(3598, resolveCartDiscount({ totalItems: 2 }))).toBe(1799);
    expect(discountedSubtotal(5397, resolveCartDiscount({ totalItems: 3 }))).toBe(3598);
  });
});

describe("the offer ladder", () => {
  /* The list that every bag, page and checkout reads: one offer, nothing
     beside it. */
  it("is the shop's one offer and nothing else, at the same rate in the table of codes", () => {
    expect(QUANTITY_OFFERS).toEqual([THE_OFFER]);
    expect(TOP_QUANTITY_OFFER).toBe(THE_OFFER);
    expect(PROMO_DISCOUNTS).toEqual({ [OFFER]: THE_OFFER.rate });
    expect(RUNG_GRID_COLS).toBe("grid-cols-1");
  });

  it("counts down to the offer, and is zero once the bag has it", () => {
    expect([0, 1, 2, 3, 7].map(itemsToQuantityOffer)).toEqual([0, 1, 2, 3, 7].map((pieces) => Math.max(0, FROM - pieces)));
  });

  it("names what the bag has and what is ahead of it", () => {
    for (let pieces = 0; pieces < FROM; pieces++) {
      expect(earnedQuantityOffer(pieces)).toBeNull();
      expect(nextQuantityOffer(pieces)).toBe(THE_OFFER);
    }
    for (const pieces of [FROM, FROM + 1, 9]) {
      expect(earnedQuantityOffer(pieces)).toBe(THE_OFFER);
      expect(nextQuantityOffer(pieces)).toBeNull();
    }
  });

  it("puts its one stop in the middle of the track", () => {
    expect(QUANTITY_OFFERS.map((_, i) => rungPosition(i))).toEqual([1 / 2]);
  });

  /* One piece is half the way to the stop, and with the offer the track is
     full. The bar never moves backwards. */
  it("fills as the bag does and caps at full", () => {
    const steps = [0, 1, 2, 3, 9].map(quantityOfferProgress);
    expect(steps).toEqual([0, 1 / 4, 1, 1, 1]);
  });

  it("keeps any further rung above the one before it, in pieces and in reward", () => {
    const rungs: ReadonlyArray<{ minQuantity: number; rate: number }> = QUANTITY_OFFERS;
    for (let i = 1; i < rungs.length; i += 1) {
      expect(rungs[i].minQuantity).toBeGreaterThan(rungs[i - 1].minQuantity);
      expect(rungs[i].rate).toBeGreaterThan(rungs[i - 1].rate);
    }
  });
});

describe("addOnEffect: what one more piece does to the bag", () => {
  const bagOf = (bag: number[], promoCode?: string) => ({ subtotal: sum(bag), totalItems: bag.length, promoCode, lines: linesOf(bag) });
  const effect = (bag: number[], price: number, promoCode?: string) => addOnEffect(bagOf(bag, promoCode), price);
  const expected = (bag: number[], price: number) => {
    const adds = costs([...bag, price]) - costs(bag);
    return { adds, saves: Math.max(0, price - adds), rate: 1 - costs([...bag, price]) / sum([...bag, price]) };
  };
  const same = (is: ReturnType<typeof effect>, shall: ReturnType<typeof expected>) => {
    expect([is.adds, is.saves]).toEqual([shall.adds, shall.saves]);
    expect(is.rate).toBeCloseTo(shall.rate, 10);
  };

  it("is the change in the bag's total, for the second piece and every one after it", () => {
    for (const bag of [[4299], [1799], [4299, 2699], [1799, 1799, 1799], [4899, 3199, 1799, 899]]) {
      for (const price of PRICES) same(effect(bag, price), expected(bag, price));
    }
  });

  it("adds the first piece at its own price", () => {
    expect(effect([], 2699)).toEqual({ adds: 2699, saves: 0, rate: 0 });
  });

  it("is the same with a code of an ended offer kept or typed", () => {
    for (const code of ENDED) for (const bag of [[4299], [4299, 2699]]) same(effect(bag, 2699, code), expected(bag, 2699));
  });

  /* A piece may cost nothing, but no piece ever makes the total less. */
  it("never lowers the total", () => {
    for (const bag of [[4299], [4299, 2699], [4299, 2699, 899]]) for (const price of PRICES) expect(effect(bag, price).adds).toBeGreaterThanOrEqual(0);
  });

  it("reads like this in rupees", () => {
    // Beside one of ₹2,899 one of ₹2,499 is the free one; one of ₹3,299 is paid, and the first is free.
    expect(effect([2899], 2499)).toMatchObject({ adds: 0, saves: 2499 });
    expect(effect([2899], 3299)).toMatchObject({ adds: 400, saves: 2899 });
    // As the third, one of ₹899 is the free one, and the ₹2,499 is paid. The fourth is free again.
    expect(effect([2899, 2499], 899)).toMatchObject({ adds: 2499, saves: 0 });
    expect(effect([2899, 2499, 899], 2499)).toMatchObject({ adds: 0, saves: 2499 });
  });

  it("counts several at once as the bag then does", () => {
    for (const bag of [[], [2299], [2299, 1399]]) for (const more of [[2299, 2299], [1999, 899, 899]]) {
      const { sum: goods, adds, saves } = addsEffect(bagOf(bag), more);
      expect([goods, adds]).toEqual([sum(more), costs([...bag, ...more]) - costs(bag)]);
      expect(saves).toBe(Math.max(0, goods - adds));
    }
  });
});

describe("ladderHeadline: the offer's line in the bag", () => {
  it("names the offer over an empty bag, then the next free piece, then what is free", () => {
    expect([0, 1, 2, 3, 4].map((pieces) => ladderHeadline(pieces))).toEqual([OFFER_WORDS.line, offerNext(1), offerNow(2), offerNext(3), offerNow(4)]);
  });
});

/* End to end, as the bag totals it: one piece at its price, of two or more
   the cheaper half free, across mixed prices. */
describe("the offer on whole bags", () => {
  it.each([
    ["one piece", [4299], null],
    ["two of a kind", [1799, 1799], OFFER],
    ["two, mixed", [4299, 1799], OFFER],
    ["three of a kind", [1799, 1799, 1799], OFFER],
    ["three, mixed", [4299, 2699, 1799], OFFER],
    ["four, mixed", [4299, 4299, 2199, 1799], OFFER],
    ["five, mixed", [2699, 4299, 3199, 2299, 1799], OFFER],
  ])("%s", (_name, prices, code) => {
    const resolved = resolveCartDiscount({ totalItems: prices.length, lines: linesOf(prices) });
    expect(resolved.code).toBe(code);
    expect(discountedSubtotal(sum(prices), resolved)).toBe(costs(prices));
  });
});

/* What each of two of a piece comes to. Rounded as the bag rounds, from the
   piece's own price, never typed in. */
describe("pieceAtRung", () => {
  it("is half the piece's own price, since one of the two is free", () => {
    for (const price of PRICES) expect(pieceAtRung(price, THE_OFFER)).toBe(Math.round(price / 2));
  });

  /* ₹1,799 for two is ₹899.50 each, said as ₹900. */
  it("stays within half a rupee a piece of what the bag charges for two", () => {
    for (const price of PRICES) {
      const bag = discountedSubtotal(2 * price, resolveCartDiscount({ totalItems: 2, lines: linesOf([price, price]) }));
      expect(Math.abs(bag - 2 * pieceAtRung(price, THE_OFFER))).toBeLessThanOrEqual(1);
    }
  });
});

describe("pdpOfferStatus: a page's line about the offer", () => {
  const line = (bag: number[], price: number, promoCode?: string) => pdpOfferStatus({ subtotal: sum(bag), totalItems: bag.length, promoCode, lines: linesOf(bag) }, price);

  it("says the offer needs no code while the bag is empty", () => {
    expect(line([], 1799)).toBe("Applied in your bag. No code needed.");
  });

  /* Every pair of prices the shop sells at: the figure is the change in the bag's total. */
  it("prices this piece as the second, by the bag's own maths", () => {
    for (const other of PRICES) for (const price of PRICES) {
      const adds = costs([other, price]) - other;
      expect(line([other], price)).toBe(adds === 0 ? "Free with what is in your bag." : `Adds ${rupees(adds)} to your total, not ${rupees(price)}: the lower-priced piece is free.`);
    }
  });

  it("from two pieces on, names the next step and what this one adds", () => {
    expect(line([2899, 2499], 899)).toBe("Buy 1 more, get 1 more free. This one adds ₹2,499 to your total.");
    expect(line([2899, 2499], 3299)).toBe("Buy 1 more, get 1 more free. This one adds ₹3,299 to your total.");
    expect(line([2899, 2499, 899], 2499)).toBe("Free with what is in your bag.");
  });

  it("never offers, names or counts a code of an ended offer", () => {
    for (const code of ENDED) for (const bag of [[], [2199], [2199, 2199]]) expect(line(bag, 1799, code)).toBe(line(bag, 1799));
  });
});
