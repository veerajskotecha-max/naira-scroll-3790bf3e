import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHECKOUT_DOMAIN } from "@/lib/shopify";
import { THE_OFFER } from "@/lib/theOffer";
import CartCheckoutRedirect from "./CartCheckoutRedirect";

/*
  A Shopify checkout link that lands on the shop's own address is sent on to
  the checkout with everything it carried, but for the code of an offer that
  has ended: Shopify would take that for as long as it holds the code.
*/
const sentTo = vi.fn();
const follow = (link: string) => {
  render(
    <MemoryRouter initialEntries={[link]}>
      <Routes>
        <Route path="/cart/c/:token" element={<CartCheckoutRedirect />} />
        <Route path="/checkouts/cn/:token/*" element={<CartCheckoutRedirect />} />
      </Routes>
    </MemoryRouter>,
  );
  expect(sentTo).toHaveBeenCalledTimes(1);
  return new URL(sentTo.mock.calls[0][0]);
};

beforeEach(() => vi.stubGlobal("location", { ...window.location, replace: sentTo }));
afterEach(() => {
  cleanup();
  sentTo.mockClear();
  vi.unstubAllGlobals();
});

describe("a checkout link on the shop's own address", () => {
  it.each(["BUY2", "BUY3", "BUY4", "NAIRA10", "FRIENDSANDFAMILY", "naira10", " Friends-and-Family "])("goes on without the ended code %j, and with all else", (code) => {
    const to = follow(`/cart/c/TOKEN?key=K&discount=${encodeURIComponent(code)}&utm_source=meta`);
    expect(`${to.host}${to.pathname}`).toBe(`${CHECKOUT_DOMAIN}/checkouts/cn/TOKEN`);
    expect(Object.fromEntries(to.searchParams)).toEqual({ key: "K", utm_source: "meta", channel: "online_store" });
  });

  /* The offer's own, which the bag puts there itself, and any code the shop
     has given out and this site knows nothing of. */
  it.each([THE_OFFER.code, "SORRY500"])("keeps %s", (code) => {
    const to = follow(`/checkouts/cn/TOKEN?key=K&discount=${code}`);
    expect(Object.fromEntries(to.searchParams)).toEqual({ key: "K", discount: code, channel: "online_store" });
  });

  it("is the same link without a code", () => {
    expect(String(follow("/checkouts/cn/TOKEN?key=K"))).toBe(`https://${CHECKOUT_DOMAIN}/checkouts/cn/TOKEN?key=K&channel=online_store`);
    expect(screen.getByText("Taking you to secure checkout")).toBeTruthy();
  });
});
