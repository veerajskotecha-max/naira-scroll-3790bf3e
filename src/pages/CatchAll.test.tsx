import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reportShopperPerformance } from "@/lib/shopperPerformance";
import CatchAll from "./CatchAll";

/*
  The host answers any address without a file of its own with the homepage's
  pre-built HTML: canonical "/", "index, follow". Whatever the app draws for an
  address that is not a page has to replace both, or the soft 404 is indexed as
  a copy of the homepage. The order-link state did not: it rendered no head.
*/
vi.mock("@/lib/shopperPerformance", () => ({ reportShopperPerformance: vi.fn() }));
vi.mock("@/components/calm/shop/Frame", () => ({ default: ({ children }: { children: React.ReactNode }) => children }));

const homepageHead = () => {
  document.head.innerHTML =
    '<link rel="canonical" href="https://nairaflore.com/" data-rh="true">' +
    '<meta name="robots" content="index, follow, max-image-preview:large" data-rh="true">' +
    '<meta property="og:url" content="https://nairaflore.com/" data-rh="true">';
};
const head = () => ({
  canonical: document.head.querySelectorAll('link[rel="canonical"]').length,
  ogUrl: document.head.querySelectorAll('meta[property="og:url"]').length,
  robots: [...document.head.querySelectorAll('meta[name="robots"]')].map((m) => m.getAttribute("content")),
});
const mount = (path: string) =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <CatchAll />
      </MemoryRouter>
    </HelmetProvider>,
  );

describe("an address that is not a page", () => {
  const realLocation = window.location;
  beforeEach(homepageHead);
  afterEach(() => Object.defineProperty(window, "location", { value: realLocation, configurable: true, writable: true }));

  it("drops the homepage's canonical and says noindex on Coming Soon", async () => {
    mount("/pages/no-such-page");
    await waitFor(() => expect(head()).toEqual({ canonical: 0, ogUrl: 0, robots: ["noindex, follow"] }));
  });

  it("does the same while an order link is handed to Shopify", async () => {
    Object.defineProperty(window, "location", { value: { ...realLocation, replace: vi.fn() }, configurable: true, writable: true });
    mount("/68096065698/orders/fake-token/authenticate");
    await waitFor(() => expect(head()).toEqual({ canonical: 0, ogUrl: 0, robots: ["noindex, follow"] }));
  });
});

/*
  "Find my order" leads over an address of ours to Shopify's sign-in. It ended
  on Coming Soon, and each time it was reported as an unknown page.
*/
describe("a page of Shopify's under an address of ours", () => {
  const START = "/services/login_with_shop/buyer/start";
  const RETURN_TO = "https://shopify.com/authentication/68096065698/oauth/authorize?client_id=x&redirect_uri=https%3A%2F%2Fshopify.com%2F68096065698%2Faccount";
  const signIn = `${START}?code_challenge=abc&ctx=x&return_to=${encodeURIComponent(RETURN_TO)}`;
  const realLocation = window.location;
  const replace = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(reportShopperPerformance).mockClear();
    replace.mockClear();
    sessionStorage.clear();
    delete window.__nairaSentOn;
    Object.defineProperty(window, "location", { value: { ...realLocation, replace }, configurable: true, writable: true });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    delete window.__nairaSentOn;
    Object.defineProperty(window, "location", { value: realLocation, configurable: true, writable: true });
  });
  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

  it.each([
    ["the sign-in", signIn, RETURN_TO, "Taking you to sign in…", "Continue to sign in"],
    [
      "an order",
      "/68096065698/orders/fake-token/authenticate?key=abc",
      "https://payments.nairaflore.com/68096065698/orders/fake-token/authenticate?key=abc",
      "Opening your order…",
      "View your order",
    ],
  ])("hands %s over at once, says so, and offers the way by hand after 3 seconds", (_, path, target, title, way) => {
    mount(path);
    expect(replace.mock.calls).toEqual([[target]]);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title);
    wait(2900);
    expect(screen.queryByRole("link")).toBeNull();
    wait(200);
    expect(screen.getByRole("link", { name: way })).toHaveAttribute("href", target);
    expect(replace).toHaveBeenCalledTimes(1);
    expect(reportShopperPerformance).not.toHaveBeenCalled();
  });

  it("does not ask Shopify a second time where the homepage's file has sent the tab on already", () => {
    window.__nairaSentOn = true;
    mount(signIn);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Taking you to sign in…");
    expect(replace).not.toHaveBeenCalled();
    expect(reportShopperPerformance).not.toHaveBeenCalled();
  });

  it("keeps a tab that only goes round on Track your order", () => {
    for (let i = 0; i < 3; i++) {
      delete window.__nairaSentOn; // the page is loaded again
      mount(signIn);
      cleanup();
    }
    expect(replace.mock.calls).toEqual([[RETURN_TO], [RETURN_TO], ["/track-order"]]);
    expect(reportShopperPerformance).not.toHaveBeenCalled();
  });

  it("is an unknown page like any other where it is not the way to Shopify's sign-in", () => {
    mount(`${START}?return_to=${encodeURIComponent("https://shopify.com.evil.example/authentication/68096065698/")}`);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Coming soon");
    expect(replace).not.toHaveBeenCalled();
    expect(vi.mocked(reportShopperPerformance).mock.calls).toEqual([["unknown_page"]]);
  });
});
