import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rupees } from "@/components/clean";
import { QUANTITY_OFFERS, pieceAtRung } from "@/lib/promo";
import type { StackMark } from "@/lib/showBag";
import { TONES } from "@/lib/tone";

/* PREVIEW ONLY (look "c", lib/look.ts): the offer as a row of settings. */
const motion = vi.hoisted(() => ({ sparkle: vi.fn() }));
vi.mock("@/lib/showMotion", () => ({ sparkle: motion.sparkle }));

import ShowStack from "./ShowStack";

const gold: StackMark = { kind: "metal", fill: TONES.gold.fill, tone: TONES.gold };
const green: StackMark = { kind: "stone", fill: TONES.green.fill, tone: TONES.green };
const violet: StackMark = { kind: "stone", fill: TONES.violet.fill, tone: TONES.violet };

const settings = () => [...document.querySelectorAll("[data-setting]")].map((el) => el.getAttribute("data-state"));
const steps = () =>
  [...document.querySelectorAll(".sp-stack__steps > li")].map((li) => ({
    head: li.querySelector("b")?.firstChild?.textContent ?? "",
    note: li.querySelector(":scope > span:not(.nc-sr)")?.textContent ?? "",
    state: li.getAttribute("data-state"),
  }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the row of stones in the bag", () => {
  it("one piece: its stone is set, the 10% step is the one ahead, and the gift says how far", () => {
    render(<ShowStack place="bag" units={[gold]} totalItems={1} goodsTotal={899} chain={false} rate={0} />);
    expect(settings()).toEqual(["set", "open", "open", "open"]);
    expect(document.querySelectorAll("[data-setting] .gm")).toHaveLength(1);
    /* The sheet's title counts the pieces, so the first setting has no words here. */
    expect(steps()).toEqual([
      { head: "10% off", note: "with 2 pieces", state: "next" },
      { head: "20% off", note: "with 3 pieces", state: "later" },
      { head: "Free chain", note: "₹3,101 to go", state: "later" },
    ]);
    expect(document.querySelector('[role="status"]')?.textContent).toBe("A second piece takes 10% off your bag. ₹3,101 more for the free chain");
  });

  it("three pieces and the gift: every setting holds a stone and every step is earned", () => {
    render(<ShowStack place="bag" units={[gold, green, violet]} totalItems={5} goodsTotal={5076} chain rate={0.2} />);
    expect(settings()).toEqual(["set", "set", "set", "set"]);
    expect(steps().map((s) => s.state)).toEqual(["earned", "earned", "earned"]);
    expect(steps()[2]).toMatchObject({ head: "Free chain", note: "Earned" });
    expect(document.querySelector('[role="status"]')?.textContent).toBe("20% off your bag, the best price. Free chain earned");
    const track = document.querySelector<HTMLElement>(".sp-stack__track");
    expect(track?.style.getPropertyValue("--p")).toBe("1");
    expect(track?.style.getPropertyValue("--q")).toBe("1");
  });

  it("the track and its stones are hidden from a screen reader, which hears the words", () => {
    render(<ShowStack place="bag" units={[gold, green]} totalItems={2} goodsTotal={2968} chain={false} rate={0.1} />);
    expect(document.querySelector(".sp-stack__track")?.getAttribute("aria-hidden")).toBe("true");
    expect(document.querySelector(".sp-stack__steps li[data-state='earned']")?.textContent).toBe("10% offwith 2 pieces, earned in your bag");
  });
});

describe("the row of stones on a piece's page", () => {
  it("an empty bag: this piece waits in the first setting and each step is priced for it", () => {
    render(<ShowStack place="page" units={[]} totalItems={0} goodsTotal={0} chain={false} rate={0} ghost={violet} price={899} />);
    expect(settings()).toEqual(["wait", "open", "open", "open"]);
    const waiting = document.querySelector<HTMLElement>('[data-setting][data-state="wait"]');
    expect(waiting?.querySelector(".gm")).not.toBeNull();
    expect(waiting?.style.getPropertyValue("--o")).toBe(TONES.violet.deep);
    expect(steps()).toEqual([
      /* Where this piece stands; the one step in bold is the next one. */
      { head: "This piece", note: "₹899", state: "here" },
      { head: "10% off", note: `${rupees(pieceAtRung(899, QUANTITY_OFFERS[0]))} with 2`, state: "next" },
      { head: "20% off", note: `${rupees(pieceAtRung(899, QUANTITY_OFFERS[1]))} with 3`, state: "later" },
      { head: "Free chain", note: "on ₹4,000+", state: "later" },
    ]);
    /* The page's own sentence is the live one; the row adds no second voice. */
    expect(document.querySelector('[role="status"]')).toBeNull();
  });

  it("a bag with one piece: it is set, and this piece waits in the 10% setting", () => {
    render(<ShowStack place="page" units={[gold]} totalItems={1} goodsTotal={1049} chain={false} rate={0} ghost={violet} price={899} />);
    expect(settings()).toEqual(["set", "wait", "open", "open"]);
    expect(steps()[0]).toEqual({ head: "Your bag", note: "1 piece", state: "here" });
    expect(steps().filter((s) => s.state === "next").map((s) => s.head)).toEqual(["10% off"]);
  });

  it("a piece already in the bag does not wait a second time", () => {
    render(<ShowStack place="page" units={[violet]} totalItems={1} goodsTotal={899} chain={false} rate={0} ghost={null} price={899} />);
    expect(settings()).toEqual(["set", "open", "open", "open"]);
  });

  it("a pre-order choice earns no step: nothing is set and nothing waits", () => {
    render(<ShowStack place="page" units={[gold]} totalItems={1} goodsTotal={1049} chain={false} rate={0} ghost={violet} price={899} muted />);
    expect(settings()).toEqual(["open", "open", "open", "open"]);
    expect(steps().every((s) => s.state === "later")).toBe(true);
    expect(steps()[1].note).toBe("with 2 pieces");
    expect(document.querySelector(".sp-stack")?.hasAttribute("data-muted")).toBe(true);
  });
});

describe("a step earned a moment ago", () => {
  it("throws sparks in its piece's colours, and never on arrival", () => {
    const { rerender } = render(<ShowStack place="bag" units={[gold]} totalItems={1} goodsTotal={899} chain={false} rate={0} />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(motion.sparkle).not.toHaveBeenCalled();
    rerender(<ShowStack place="bag" units={[gold, green]} totalItems={2} goodsTotal={2968} chain={false} rate={0.1} />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(motion.sparkle).toHaveBeenCalledTimes(1);
    const [host, colours] = motion.sparkle.mock.calls[0];
    expect(host).toBe(document.querySelectorAll("[data-setting]")[1]);
    expect(colours).toEqual([TONES.green.fill, TONES.green.deep, "#C99A4C"]);
  });

  it("the gift, when the bag's total reaches it, in the gift's blush", () => {
    const { rerender } = render(<ShowStack place="bag" units={[gold, green, violet]} totalItems={3} goodsTotal={3478} chain={false} rate={0.2} />);
    rerender(<ShowStack place="bag" units={[gold, green, violet]} totalItems={4} goodsTotal={4277} chain rate={0.2} />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(motion.sparkle).toHaveBeenCalledTimes(1);
    expect(motion.sparkle.mock.calls[0][0]).toBe(document.querySelector("[data-setting][data-gift]"));
    expect(motion.sparkle.mock.calls[0][1]).toEqual(["#FFBDA8", "#D98C73", "#C99A4C"]);
  });
});
