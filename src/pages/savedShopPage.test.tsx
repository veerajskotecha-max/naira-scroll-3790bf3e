import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { jewellery as bundled, type JewelPiece } from "@/data/jewellery";
import { jewellerySnapshot } from "@/data/jewellerySnapshot";

/*
  Shop All and the category pages are pre-built with the whole catalogue. The
  app that takes such a page over must draw it again exactly as it stands,
  though it knows only the bundled pieces until Shopify answers: other cards
  stood in the first rows for a second and a half before the page carried its
  own (lib/savedShop).
*/
const live = vi.hoisted(() => ({ jewellery: [] as unknown[], isLive: false, isLoading: true }));
vi.mock("@/hooks/useLiveJewellery", () => ({ useLiveJewellery: () => live }));
vi.mock("@/hooks/usePieceVisits", () => ({ usePieceVisits: () => ({}) }));
vi.mock("@/lib/shopperPerformance", () => ({ reportShopperPerformance: () => undefined }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/jewellery/RingAtelierBackdrop", () => ({ default: () => null }));
vi.mock("@/components/jewellery/JewelleryCategories", () => ({ default: () => null }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ items: [], totalItems: 0, subtotal: 0, addItem: vi.fn(), setDrawerOpen: vi.fn(), isLoading: false }) }));
vi.mock("@/contexts/WishlistContext", () => ({ useWishlist: () => ({ toggleItem: vi.fn(), isWishlisted: () => false }) }));
vi.mock("@/pageCode", () => ({ preloadRouteFor: vi.fn(() => Promise.resolve()) }));

const whole = [...bundled, ...jewellerySnapshot] as JewelPiece[];
const answered = () => Object.assign(live, { jewellery: whole, isLive: true, isLoading: false });
const waiting = () => Object.assign(live, { jewellery: bundled, isLive: false, isLoading: true });
const cannotAnswer = () => Object.assign(live, { jewellery: bundled, isLive: false, isLoading: false });

/* The build's browser says it is one, and asks for less motion
   (scripts/prerender.ts); a shopper's does neither. */
const saving = (yes: boolean) => {
  vi.stubGlobal("navigator", Object.assign(Object.create(window.navigator), { webdriver: yes }));
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: yes && /reduced-motion/.test(query), addEventListener() {}, removeEventListener() {} }));
};

const page = async (path: string) => {
  const [{ HelmetProvider }, { default: Jewellery }, { default: JewelleryCategory }] = await Promise.all([
    import("react-helmet-async"),
    import("./Jewellery"),
    import("./JewelleryCategory"),
  ]);
  const tree = () => (
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/jewellery" element={<Jewellery />} />
          <Route path="/jewellery/collections/:slug" element={<JewelleryCategory />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
  const view = render(tree());
  return { ...view, on: within(view.container), again: () => view.rerender(tree()) };
};
/** The page as the build would save it, left in the document for the app to find. */
const landOn = async (path: string) => {
  saving(true);
  answered();
  const { container, unmount } = await page(path);
  const saved = container.innerHTML;
  unmount();
  saving(false);
  document.body.innerHTML = `<div id="root">${saved}</div>`;
  const prebuilt = document.getElementById("root")!.cloneNode(true) as HTMLElement;
  /* The app's code loads afresh with the page, as it does for a shopper. */
  vi.resetModules();
  return prebuilt;
};
const cards = (at: ParentNode) => [...at.querySelectorAll("article")].map((card) => card.outerHTML);

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  document.head.innerHTML = "";
  sessionStorage.clear();
});

describe.each(["/jewellery", "/jewellery/collections/rings", "/jewellery/collections/bracelets"])("%s, as a shopper lands on it", (path) => {
  it("is drawn by the app as it was saved, while Shopify has yet to answer", async () => {
    const prebuilt = await landOn(path);
    expect(cards(prebuilt).length).toBeGreaterThan(15);
    waiting();
    const { container } = await page(path);
    expect(cards(container)).toEqual(cards(prebuilt));
    for (const part of [".sp-head", ".sp-rail", "header"]) expect(container.querySelector(part)?.outerHTML, part).toBe(prebuilt.querySelector(part)?.outerHTML);
  });

  it("is then Shopify's, whatever it was saved with", async () => {
    await landOn(path);
    waiting();
    const { container, again } = await page(path);
    const [first] = whole.filter((piece) => container.querySelector(`article a[href^="/jewellery/${piece.handle}"]`));
    Object.assign(live, { jewellery: whole.map((piece) => (piece.handle === first.handle ? { ...piece, name: "A new name" } : piece)), isLive: true, isLoading: false });
    again();
    expect(container.querySelector(`article a[aria-label*="A new name"]`)).not.toBeNull();
  });
});

describe("Shop All before Shopify answers", () => {
  it("says its counts from the first drawing, and offers the rest of the shop", async () => {
    const prebuilt = await landOn("/jewellery");
    waiting();
    const { container, on } = await page("/jewellery");
    const total = new Set(whole.map((piece) => piece.handle)).size;
    expect(on.getByText(`${total} pieces`)).toBeTruthy();
    expect(on.getByRole("button", { name: `SHOW MORE (${total - 30})` })).toBeTruthy();
    expect(on.getByRole("button", { name: /^Gold, \d+ pieces$/ })).toBeTruthy();
    expect(prebuilt.textContent).toContain("BESTSELLER");
    expect(container.textContent).toContain("BESTSELLER");
  });

  it("offers no more than it holds when Shopify cannot answer", async () => {
    await landOn("/jewellery");
    cannotAnswer();
    const { container, on } = await page("/jewellery");
    expect(cards(container)).toHaveLength(30);
    expect(on.queryByRole("button", { name: /SHOW MORE/ })).toBeNull();
  });

  it("lets go of the saved cards as soon as something is chosen", async () => {
    await landOn("/jewellery");
    waiting();
    const { container, on } = await page("/jewellery");
    fireEvent.click(on.getByRole("button", { name: "Earrings" }));
    const kinds = [...container.querySelectorAll('article a[aria-label^="View "]')].map((a) => a.getAttribute("href")!.split("/")[2].split("?")[0]);
    expect(kinds.length).toBeGreaterThan(0);
    for (const handle of kinds) expect(bundled.find((piece) => piece.handle === handle)?.category, handle).toBe("Earrings");
  });

  it("opens on the bundled pieces, without a count, when it was reached from another page", async () => {
    waiting();
    const { container } = await page("/jewellery");
    expect(cards(container)).toHaveLength(bundled.length);
    expect(container.querySelector(".sp-head")?.textContent).not.toMatch(/\d+ pieces/);
    expect(document.getElementById("nf-shop")).toBeNull();
  });
});

describe("what the page carries", () => {
  it("is written by the build alone, never in a shopper's browser", async () => {
    answered();
    saving(false);
    const shopper = await page("/jewellery");
    expect(shopper.container.querySelector("#nf-shop")).toBeNull();
    shopper.unmount();
    saving(true);
    const build = await page("/jewellery");
    const said = JSON.parse(build.container.querySelector("#nf-shop")!.textContent!);
    expect(said).toMatchObject({ page: "/jewellery", total: new Set(whole.map((piece) => piece.handle)).size });
    expect(said.cards).toHaveLength(30);
  });
});
