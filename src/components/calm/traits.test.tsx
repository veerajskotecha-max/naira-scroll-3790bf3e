import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import Page from "./Page";
import { detailsOf, traitsOf } from "./traits";
import type { Piece } from "./types";
import type { Model } from "./Wear";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
type Listed = Piece & { page: string };
/* As the shop puts them together: what its list knows of a piece, and what the file of its page says. */
const list = JSON.parse(read("src/data/calm/index.json")) as { pieces: Listed[]; model: Model };
const pieces = list.pieces.map((p): Listed => ({ ...p, ...JSON.parse(read(`public/assets/j/d/${p.page}.json`)).pieces[p.handle] }));
const piece = (handle: string) => pieces.find((p) => p.handle === handle)!;
/* Once for each metal it can be chosen in. */
const each = pieces.flatMap((p) => (p.choice?.find((c) => c.name === "Metal")?.of.map((o) => o.say) ?? [undefined]).map((chosen) => ({ p, chosen, id: chosen ? `${p.handle}, ${chosen}` : p.handle })));
const lines = (p: Piece) => p.details!.filter((d) => !d.startsWith("Care: "));
const count = (says: (string | undefined)[]) => says.reduce<Record<string, number>>((all, s) => ({ ...all, [s ?? "none"]: (all[s ?? "none"] ?? 0) + 1 }), {});
const say = (p: Piece, chosen?: string) => traitsOf({ ...p, chosen }).map((t) => t.say);

/* The stone's mark, where it has one. */
const stone = (p: Piece, chosen?: string) => traitsOf({ ...p, chosen }).find((t) => t.icon === "stone")?.say;

describe("the marks over the button", () => {
  it("say of every piece that it keeps its colour, and every page does so in its own words", () => {
    expect(pieces).toHaveLength(222);
    for (const { p, chosen, id } of each) {
      expect(say(p, chosen)[0], id).toBe("Anti-tarnish");
      expect([...lines(p), ...p.stays!.say].join("\n"), id).toMatch(/anti-tarnish|resist tarnish/i);
    }
  });

  it("name PVD on every piece, and gold only where all of it is gold", () => {
    for (const { p, chosen, id } of each) {
      /* Told apart by what the shop's list calls it, which the marks are not read from. */
      const called = `${p.name} ${p.made} ${p.metal}`;
      const gold = chosen ? chosen === "Gold" : /gold/i.test(called) && !/silver|rhodium|two-tone/i.test(called);
      expect(say(p, chosen)[1], id).toBe(!gold ? "PVD coated" : /rose gold/i.test(called) ? "Rose gold PVD" : "18K gold PVD");
    }
    expect(count(each.map(({ p, chosen }) => say(p, chosen)[1]))).toEqual({ "18K gold PVD": 186, "PVD coated": 49, "Rose gold PVD": 2 });
  });

  it("follow the metal she has chosen, whatever stands behind it", () => {
    expect(say(piece("watch-link-ring"), "Gold, US 7")[1]).toBe("18K gold PVD");
    expect(say(piece("watch-link-ring"), "Silver, US 7")[1]).toBe("PVD coated");
  });

  /* The owner, 30 Dec 2026: bring back "3-year assurance" and "Skin-friendly". */
  it("end with what every piece is: kind to the skin, and its plating assured for 3 years", () => {
    for (const { p, chosen, id } of each) expect(say(p, chosen).slice(-2), id).toEqual(["Skin-friendly", "3-year assurance"]);
  });

  it("speak of zirconia only where the piece's own words do; without it there are four", () => {
    for (const { p, chosen, id } of each) {
      const marks = say(p, chosen);
      if (stone(p, chosen)) expect([p.about, ...lines(p)].join("\n"), id).toMatch(/cubic zirconia/i);
      /* The list says it as well, but of this one it names the metal only. */
      if (p.handle !== "two-tone-heart-snake-chain") expect(marks.length, id).toBe(/zirconia/i.test(p.made!) ? 5 : 4);
    }
    expect(count(pieces.map((p) => stone(p)))).toEqual({ "Zirconia stones": 156, "Zirconia stone": 21, none: 45 });
    expect(pieces.filter((p) => stone(p) === "Zirconia stone").map((p) => p.handle).sort()).toEqual([
      "asscher-solitaire-pendant", "asscher-solitaire-ring", "baroque-bloom-cuff", "crystal-pear-ear-cuff", "cushion-bezel-pendant", "cushion-solitaire-ring", "dewdrop-bezel-necklace",
      "emerald-square-ear-cuff", "lumiere-oval-solitaire-pendant", "lumiere-oval-solitaire-ring", "marquise-molten-bar-ring", "molten-crystal-pendant-petite", "molten-solitaire-pendant",
      "molten-wave-oval-ring", "petite-pear-solitaire-necklace", "petite-pear-solitaire-ring", "round-solitaire-pendant", "serpentine-whisper-chain", "serpentine-whisper-chain-silver",
      "soleil-petal-pendant", "v-bar-teardrop-necklace",
    ]);
  });

  it("never say more than that", () => {
    const all = new Set(each.flatMap(({ p, chosen }) => say(p, chosen)));
    expect([...all].sort()).toEqual(["18K gold PVD", "3-year assurance", "Anti-tarnish", "PVD coated", "Rose gold PVD", "Skin-friendly", "Zirconia stone", "Zirconia stones"]);
  });
});

describe("the lines under Details", () => {
  it("name PVD at every piece, once where they did not, and are left alone otherwise", () => {
    let put = 0;
    for (const { p, chosen, id } of each) {
      const was = lines(p);
      const is = detailsOf(p, chosen);
      if (p.handle === "granule-dome-ring" && chosen === "Silver") continue;
      if (/PVD/.test(was.join("\n"))) {
        expect(is, id).toEqual(was);
        continue;
      }
      put++;
      expect(is.join("\n").match(/PVD/g), id).toHaveLength(1);
      const same = is.map((d) => d.replace("PVD ", "")).slice(0, was.length);
      expect(p.handle === "two-tone-heart-snake-chain" ? same.map((d) => d.replace("Rhodium and", "Rhodium coated and")) : same, id).toEqual(was);
    }
    expect(put).toBe(94);
  });

  it("say it in the words of the piece", () => {
    const has = (handle: string, line: string) => expect(detailsOf(piece(handle)), handle).toContain(line);
    has("cushion-solitaire-studs", "Finish: Polished, gold PVD coated");
    has("asscher-solitaire-pendant", "Metal: Gold PVD coated");
    has("amethyst-filament-bracelet-silver", "Finish: Polished, rhodium PVD coated");
    has("two-tone-heart-snake-chain", "Finish: Rhodium and gold PVD coated");
    /* These two had no line about it. */
    has("cascade-pear-drop-earrings", "Finish: Gold PVD coated");
    has("petite-bow-studs", "Finish: PVD coated");
  });

  it("have no gold at the Granule Dome in silver", () => {
    const silver = detailsOf(piece("granule-dome-ring"), "Silver");
    expect(silver).toContain("Surface: Fine raised granulation");
    expect(silver).toContain("Plating: PVD coating, anti-tarnish");
    expect(silver.join("\n")).not.toMatch(/gold|18K/i);
    expect(detailsOf(piece("granule-dome-ring"), "Gold")).toContain("Plating: PVD 18K gold coating, anti-tarnish");
  });
});

describe("the row on the page", () => {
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
    render(<Page piece={p} family={[p]} model={list.model} kin={{} as never} find={() => undefined} cart={{ lines: [], add: none, set: none, remove: none }} asks={{ href: "#", number: "" }} said={[]} more={[]} ways={{ of: ["All"], onPick: none } as never} up={none} onColour={none} onOpen={none} onMenu={none} onFind={none} onHome={none} onBag={none} />);
    return screen.getByRole("list", { name: "What it is made of" });
  };
  const said = (row: HTMLElement) => within(row).getAllByRole("listitem").map((li) => li.textContent);

  it("stands right over the button, with a drawing to each mark that is not read out", () => {
    const row = open("asscher-solitaire-ring");
    expect(said(row)).toEqual(["Anti-tarnish", "18K gold PVD", "Zirconia stone", "Skin-friendly", "3-year assurance"]);
    expect(row.nextElementSibling).toHaveClass("ca-buy");
    for (const li of within(row).getAllByRole("listitem")) expect(li.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("changes with the metal, and so do the Details", () => {
    const row = open("granule-dome-ring");
    const details = () => screen.getByRole("button", { name: /^Details/ }).closest(".ca-fold")!.textContent!;
    expect(said(row)).toEqual(["Anti-tarnish", "18K gold PVD", "Skin-friendly", "3-year assurance"]);
    expect(details()).toContain("PVD 18K gold coating, anti-tarnish");
    fireEvent.click(within(row.parentElement!).getByRole("radio", { name: "Silver" }));
    expect(said(row)).toEqual(["Anti-tarnish", "PVD coated", "Skin-friendly", "3-year assurance"]);
    expect(details()).toContain("PVD coating, anti-tarnish");
    expect(details()).not.toMatch(/gold|18K/i);
  });

  it("says each mark in two short lines, and leaves no space out", () => {
    const row = open("asscher-solitaire-ring");
    expect(within(row).getAllByRole("listitem").map((li) => [...li.querySelectorAll("span")].map((s) => s.textContent))).toEqual([["Anti-", "tarnish"], ["18K gold ", "PVD"], ["Zirconia ", "stone"], ["Skin-", "friendly"], ["3-year ", "assurance"]]);
  });

  it("is as high as the photograph has become lower, so the button stays where it was", () => {
    const css = read("src/components/calm/calm.css");
    const low = css.slice(css.indexOf(".ca-first { --traits:"));
    const px = (of: string, rule: RegExp) => Number(rule.exec(of)![1]);
    const sum = (of: string, at: string) => px(of, new RegExp(`${at}\\.ca-traits \\{[^}]*padding-top: (\\d+)px`)) + 2 * px(of, new RegExp(`${at}\\.ca-traits \\{[^}]*line-height: (\\d+)px`)) + px(of, new RegExp(`${at}\\.ca-traits svg \\{[^}]*height: (\\d+)px; margin`)) + px(of, new RegExp(`${at}\\.ca-traits svg \\{[^}]*margin(?:-bottom)?:(?: 0 auto)? (\\d+)px`));
    expect(sum(css, "\\n")).toBe(px(css, /\n {2}--traits: (\d+)px/));
    expect(sum(low, "\\.ca-first ")).toBe(px(low, /--traits: (\d+)px/));
    expect(css).toMatch(/\n\.ca-traits \{[^}]*height: var\(--traits\)/);
    expect(css).toContain("flex: 1 0 calc(206px - var(--traits))");
    expect(low).toContain("flex-basis: calc(184px - var(--traits))");
  });
});
