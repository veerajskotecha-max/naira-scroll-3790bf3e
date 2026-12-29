import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { RING_SIZE_CHART } from "@/data/ringSizing";
import Guide, { bendsOf, guideOf } from "./Guide";
import Page from "./Page";
import { noteOf } from "./Tile";
import type { Piece } from "./types";
import type { Model } from "./Wear";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
type Listed = Piece & { page: string };
const list = JSON.parse(read("src/data/calm/index.json")) as { pieces: Listed[]; model: Model };
const pieces = list.pieces.map((p): Listed => ({ ...p, ...JSON.parse(read(`public/assets/j/d/${p.page}.json`)).pieces[p.handle] }));
const piece = (handle: string) => pieces.find((p) => p.handle === handle)!;
const rings = pieces.filter((p) => p.place === "ring");

describe("ring sizes", () => {
  it("are said in US numbers and in no others, in the lists, on every page and in the journal", () => {
    const indian = /indian\s+(?:ring\s+)?(?:sizes?\b|\d)|\(indian|\bind\b\s*\d/i;
    expect(JSON.stringify(pieces)).not.toMatch(indian);
    for (const file of ["src/data/seoContent.ts", "public/llms.txt", "src/components/calm/Choose.tsx", "src/components/calm/Tile.tsx", "src/components/calm/bits.tsx", "src/components/calm/Story.tsx"]) expect(read(file), file).not.toMatch(indian);
    for (const p of rings) {
      const note = noteOf(p);
      if (note) expect(note, p.handle).toMatch(/^US sizes? \d|^US \d, in stock$|^Adjustable, (US \d+ to \d+|about 17 mm inside)$/);
    }
  });

  it("stand under a ring in the list as they can be had", () => {
    expect(noteOf(piece("watch-link-ring"))).toBe("US sizes 5 to 9");
    expect(noteOf(piece("cushion-halo-ring"))).toBe("Adjustable, US 5 to 9");
    expect(noteOf(piece("twin-cluster-open-ring"))).toBe("Adjustable, US 6 to 8");
    expect(noteOf({ ...piece("pave-wrap-ring"), out: undefined })).toBe("US size 6 only");
  });
});

describe("the size guide", () => {
  it("has the card of every piece that had one, and no card without a piece", () => {
    const cards = new Set(readdirSync(join(process.cwd(), "public/assets/j/guide-1")).map((f) => f.replace(".webp", "")));
    for (const p of pieces) {
      const src = guideOf(p);
      if (!src) continue;
      expect(existsSync(join(process.cwd(), "public", src)), p.handle).toBe(true);
      cards.delete(p.handle);
    }
    expect([...cards]).toEqual([]);
    expect(pieces.filter((p) => !guideOf(p)).map((p) => p.handle).sort()).toEqual(["pearl-link-bracelet", "riviere-classique-bracelet", "triple-dawn-cuff"]);
  });

  it("holds the chart of the shop for a ring, with her size in ink", () => {
    render(<Guide piece={piece("watch-link-ring")} chosen="Gold, US 7" />);
    const rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(rows.map((r) => r.textContent)).toEqual(RING_SIZE_CHART.map((s) => `US ${s.us}${s.diameterCm} cm${s.circumferenceCm} cm`));
    expect(rows.filter((r) => r.hasAttribute("data-mine")).map((r) => r.textContent)).toEqual(["US 71.73 cm5.44 cm"]);
    expect(screen.queryByText(/open-back ring/)).toBeNull();
  });

  it("marks the size of a ring that comes in one", () => {
    render(<Guide piece={piece("pave-wrap-ring")} />);
    expect(within(screen.getByRole("table")).getAllByRole("row").filter((r) => r.hasAttribute("data-mine"))).toHaveLength(1);
  });

  it("says how far an open ring can be bent, and which sizes of the chart are outside of that", () => {
    render(<Guide piece={piece("twin-cluster-open-ring")} />);
    expect(screen.getByText("This open-back ring adjusts to fit US 6–8. US 5 and US 9 are chart references, not its adjustable fit range.")).toBeInTheDocument();
    for (const p of rings) if (/^adjusts/.test(p.size ?? "")) expect(bendsOf(p), p.handle).toBeTruthy();
  });

  it("tells the size in a sentence where there is no card", () => {
    for (const handle of ["pearl-link-bracelet", "riviere-classique-bracelet", "triple-dawn-cuff"]) {
      const { container, unmount } = render(<Guide piece={piece(handle)} />);
      expect(container.textContent!.length, handle).toBeGreaterThan(8);
      unmount();
    }
  });
});

describe("on the page", () => {
  beforeAll(() => {
    const none = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
    vi.stubGlobal("IntersectionObserver", none);
    vi.stubGlobal("ResizeObserver", none);
    window.scrollTo = () => {};
    HTMLImageElement.prototype.decode = () => Promise.resolve();
  });
  const open = (handle: string) => {
    const none = () => {};
    const p = piece(handle);
    render(<Page piece={p} family={[p]} model={list.model} kin={{} as never} find={() => undefined} cart={{ lines: [], add: none, set: none, remove: none }} asks={{ href: "#", number: "" }} said={[]} more={[]} ways={{ of: ["All"], onPick: none } as never} up={none} onColour={none} onOpen={none} onMenu={none} onFind={none} onHome={none} onBag={none} onBuy={none} />);
    return screen.getAllByRole("button", { name: "Size guide" }).find((b) => b.closest(".ca-fold"))!;
  };

  it("is a closed line under Details, and its card is fetched only once it opens", () => {
    const line = open("fine-tennis-bracelet");
    expect(line).toHaveAttribute("aria-expanded", "false");
    expect(line.closest(".ca-know")!.querySelectorAll("h3 button")[1]).toBe(line);
    const card = () => line.closest(".ca-fold")!.querySelector("img");
    expect(card()).toBeNull();
    fireEvent.click(line);
    expect(line).toHaveAttribute("aria-expanded", "true");
    expect(card()).toHaveAttribute("src", "/assets/j/guide-1/fine-tennis-bracelet.webp");
    expect(card()).toHaveAttribute("alt", "Fine Tennis Bracelet, size guide");
    /* Closed again it stays where it is, so it does not come a second time. */
    fireEvent.click(line);
    expect(line).toHaveAttribute("aria-expanded", "false");
    expect(card()).not.toBeNull();
  });

  it("opens from right under the sizes of a ring, as often as she asks, and has its chart", () => {
    const line = open("watch-link-ring");
    const under = within(screen.getByRole("radiogroup", { name: "Ring size" }).parentElement!).getByRole("button", { name: "Size guide" });
    expect(screen.getAllByRole("radio", { name: /millimetres inside$/ })).toHaveLength(5);
    fireEvent.click(under);
    expect(line).toHaveAttribute("aria-expanded", "true");
    expect(within(line.closest<HTMLElement>(".ca-fold")!).getByRole("table")).toBeInTheDocument();
    fireEvent.click(line);
    expect(line).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(under);
    expect(line).toHaveAttribute("aria-expanded", "true");
  });
});
