import { readFileSync } from "fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_ATTR } from "./fallbackGuard";
import { programAfter } from "./programAfter";

const PARTS = ["/assets/index-A.js", "/assets/vendor-B.js", "/assets/CalmHome-C.js"];
const page =
  '<html><head><meta name="viewport" content="width=device-width">' +
  '<link rel="preload" as="font" href="/assets/j/jost.woff2" crossorigin="anonymous"><link rel="preload" as="image" href="/assets/j/her.webp" fetchpriority="high">' +
  '<link id="nf-fonts" href="https://fonts.googleapis.com/css2?family=Jost&amp;display=swap" rel="stylesheet" media="print" onload="if(location.pathname===\'/\')this.media=\'all\'">' +
  '<script type="module" crossorigin="" src="/assets/index-A.js"></script>' +
  '<link rel="modulepreload" crossorigin="" href="/assets/vendor-B.js"><link rel="modulepreload" as="script" crossorigin="" href="/assets/CalmHome-C.js">' +
  '<link rel="stylesheet" crossorigin="" href="/assets/index-D.css"></head><body><div id="root"><h1>Demi-fine jewellery</h1></div></body></html>';

describe("the saved page", () => {
  const html = programAfter(page);

  it("asks for no program of itself", () => {
    expect(html).not.toMatch(/<script[^>]*type="module"/);
    expect(html).not.toMatch(/<link[^>]*rel="modulepreload"/);
  });

  it("keeps everything else, and Google's letters unread", () => {
    for (const kept of ['href="/assets/index-D.css"', 'href="/assets/j/her.webp"', "<h1>Demi-fine jewellery</h1>", 'id="nf-fonts"', 'media="print"']) expect(html).toContain(kept);
    expect(html.match(/<link[^>]*nf-fonts[^>]*>/)?.[0]).not.toContain("onload");
  });

  it("has its loader before the first stylesheet that holds a script back", () => {
    expect(html.indexOf("<script>(function(w,d,src,parts)")).toBeGreaterThan(html.indexOf("her.webp"));
    expect(html.indexOf("<script>(function(w,d,src,parts)")).toBeLessThan(html.indexOf("/assets/index-D.css"));
  });

  it("is left alone when there is no program in it", () => {
    expect(programAfter("<html><head></head></html>")).toBe("<html><head></head></html>");
  });
});

/* The loader itself, run in a document that answers as a phone's browser does. */
type Fake = { load: () => void; error: () => void };
const start = ({ wide = false, fallback = false, there = [] as string[], ahead = true } = {}) => {
  vi.useFakeTimers();
  document.head.innerHTML = '<link rel="preload" as="font" href="/jost.woff2"><link rel="preload" as="image" href="/her.webp">';
  if (fallback) document.documentElement.setAttribute(FALLBACK_ATTR, "piece");
  const pixel = vi.fn();
  const listeners: [string, EventListener, unknown][] = [];
  const add = window.addEventListener.bind(window);
  vi.spyOn(window, "addEventListener").mockImplementation((type: string, fn: EventListenerOrEventListenerObject, how?: unknown) => {
    listeners.push([type, fn as EventListener, how]);
    add(type, fn as EventListener, how as AddEventListenerOptions);
  });
  Object.assign(window, { __fbLoad: pixel, matchMedia: () => ({ matches: wide }) });
  vi.spyOn(performance, "getEntriesByName").mockImplementation((name: string) => (there.some((t) => name.endsWith(t)) ? [{} as PerformanceEntry] : []));
  const make = document.createElement.bind(document);
  vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
    const el = make(tag);
    if (tag === "link") Object.defineProperty(el, "relList", { value: { supports: () => ahead } });
    return el;
  }) as typeof document.createElement);
  const code = programAfter(page).match(/<script>(\(function\(w,d,src,parts\)[\s\S]*?)<\/script>/)![1];
  new Function(code)();
  const fetched = () => [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"]')].map((l) => l.getAttribute("href"));
  const run = () => document.head.querySelectorAll<HTMLScriptElement>('script[type="module"]');
  const say = (el: Element, what: keyof Fake) => el.dispatchEvent(new Event(what));
  const first = () => document.head.querySelectorAll('link[rel="preload"]');
  return { pixel, fetched, run, say, first, end: () => listeners.forEach(([t, f, h]) => window.removeEventListener(t, f, h as EventListenerOptions)) };
};
let page_: ReturnType<typeof start>;
const touch = (what: string) => document.body.dispatchEvent(new Event(what, { bubbles: true }));
afterEach(() => {
  page_?.end();
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.head.innerHTML = "";
  document.documentElement.removeAttribute(FALLBACK_ATTR);
});

describe("its loader", () => {
  it("fetches the program after the letters and photographs, and runs it when the page has loaded", () => {
    page_ = start();
    expect(page_.fetched()).toEqual([]);
    page_.say(page_.first()[0], "load");
    expect(page_.fetched()).toEqual([]);
    page_.say(page_.first()[1], "error"); // one that never came holds nothing back
    expect(page_.fetched()).toEqual(PARTS);
    expect(page_.run()).toHaveLength(0);
    window.dispatchEvent(new Event("load"));
    expect(page_.run()).toHaveLength(1);
    expect(page_.run()[0].getAttribute("src")).toBe("/assets/index-A.js");
    expect(page_.run()[0].hasAttribute("crossorigin")).toBe(true); // or the browser fetches it twice
  });

  it("runs it before that if all of it is there", () => {
    page_ = start({ there: ["/jost.woff2", "/her.webp"] }); // both from an earlier visit
    expect(page_.fetched()).toEqual(PARTS);
    document.head.querySelectorAll('link[rel="modulepreload"]').forEach((l) => page_.say(l, "load"));
    expect(page_.run()).toHaveLength(1);
  });

  it("fetches it when she touches the page and runs it once her tap is over, once", () => {
    page_ = start();
    touch("pointerdown");
    expect(page_.fetched()).toEqual(PARTS);
    window.dispatchEvent(new Event("load")); // a page that changes under a finger loses the tap
    expect(page_.run()).toHaveLength(0);
    touch("pointerup");
    touch("click");
    expect(page_.run()).toHaveLength(1);
    vi.advanceTimersByTime(12000);
    expect(page_.run()).toHaveLength(1);
  });

  it("only fetches it when the touch was the start of a scroll", () => {
    page_ = start();
    touch("pointerdown");
    touch("pointercancel");
    expect(page_.fetched()).toEqual(PARTS);
    expect(page_.run()).toHaveLength(0);
    window.dispatchEvent(new Event("load"));
    expect(page_.run()).toHaveLength(1);
  });

  it("never runs it while the page is still being read", () => {
    const state = vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
    page_ = start({ there: ["/jost.woff2", "/her.webp"] });
    document.head.querySelectorAll('link[rel="modulepreload"]').forEach((l) => page_.say(l, "load"));
    expect(page_.run()).toHaveLength(0);
    state.mockReturnValue("interactive");
    document.dispatchEvent(new Event("DOMContentLoaded"));
    expect(page_.run()).toHaveLength(1);
  });

  describe("and her taps before the program is there", () => {
    const SAVED = '<div class="page"><p>Rings</p><button>Filter</button><ul><li><button>Add to bag</button></li><li><button>Add to bag</button></li></ul></div>';
    const tapped: string[] = [];
    /** what the program does when it starts: its own page in the place of the saved one */
    const takeOver = async (html = SAVED) => {
      tapped.length = 0;
      document.getElementById("root")!.innerHTML = html;
      document.querySelectorAll("#root button").forEach((b, i) => b.addEventListener("click", () => tapped.push(`${b.textContent} ${i}`)));
      await Promise.resolve(); // the observer is told
      vi.advanceTimersByTime(100);
    };
    const buttons = () => document.querySelectorAll<HTMLElement>("#root button");
    beforeEach(() => void (document.body.innerHTML = `<div id="root">${SAVED}</div>`));
    afterEach(() => void (document.body.innerHTML = ""));

    it("are kept: the same button is tapped for her, once", async () => {
      page_ = start();
      buttons()[2].click();
      expect(buttons()[2].style.opacity).toBe(".5".replace(".", "0."));
      await takeOver();
      expect(tapped).toEqual(["Add to bag 2"]);
      buttons()[0].click(); // from here on the program hears her itself
      expect(buttons()[0].style.opacity).toBe("");
      expect(tapped).toEqual(["Add to bag 2", "Filter 0"]);
    });

    it("count as the last one she made", async () => {
      page_ = start();
      buttons()[2].click();
      buttons()[0].click();
      expect(buttons()[2].style.opacity).toBe("");
      await takeOver();
      expect(tapped).toEqual(["Filter 0"]);
    });

    it("find their button when the page has moved a little, and are dropped when it is not certain", async () => {
      page_ = start();
      buttons()[0].click();
      await takeOver('<div class="page"><p>Rings</p><p>38</p><button>Sort</button><button>Filter</button></div>');
      expect(tapped).toEqual(["Filter 1"]);
      page_.end();
      vi.restoreAllMocks();
      document.body.innerHTML = `<div id="root">${SAVED}</div>`;
      page_ = start();
      buttons()[1].click();
      await takeOver('<div class="page"><p>Rings</p><ul><li><button>Add to bag</button></li><li><button>Add to bag</button></li></ul></div>');
      expect(tapped).toEqual([]);
    });

    it("on anything but a button need nothing", async () => {
      page_ = start();
      document.querySelector<HTMLElement>("#root p")!.click();
      expect(page_.run()).toHaveLength(1);
      await takeOver();
      expect(tapped).toEqual([]);
    });
  });

  it("waits for nothing on a computer, and on the home page's file standing in for another address", () => {
    page_ = start({ wide: true });
    expect(page_.run()).toHaveLength(1);
    page_.end();
    vi.restoreAllMocks();
    page_ = start({ fallback: true });
    expect(page_.run()).toHaveLength(1);
  });

  it("does not hang on a photograph that never answers, nor on a browser that cannot fetch ahead", () => {
    page_ = start();
    vi.advanceTimersByTime(2500);
    expect(page_.fetched()).toEqual(PARTS);
    vi.advanceTimersByTime(3500);
    expect(page_.run()).toHaveLength(1);
    page_.end();
    vi.restoreAllMocks();
    page_ = start({ ahead: false });
    page_.first().forEach((l) => page_.say(l, "load"));
    expect(page_.run()).toHaveLength(1);
  });

  it("lets the pixel come after the program, and at once when she touches the page", () => {
    page_ = start();
    const ask = () => (window as unknown as { __fbLoad: () => void }).__fbLoad();
    window.dispatchEvent(new Event("load"));
    ask();
    expect(page_.pixel).not.toHaveBeenCalled();
    page_.say(page_.run()[0], "load");
    expect(page_.pixel).toHaveBeenCalledTimes(1);
    page_.end();
    vi.restoreAllMocks();
    page_ = start();
    touch("pointerdown");
    ask();
    expect(page_.pixel).toHaveBeenCalledTimes(1);
  });

  it("lets the pixel come even if the program never does", () => {
    page_ = start();
    window.dispatchEvent(new Event("load"));
    (window as unknown as { __fbLoad: () => void }).__fbLoad();
    vi.advanceTimersByTime(12000);
    expect(page_.pixel).toHaveBeenCalledTimes(1);
  });
});

it("stands behind the pixel, which it lets wait, in the page's head", () => {
  const shell = readFileSync("index.html", "utf8");
  expect(shell.indexOf("f.__fbLoad=")).toBeGreaterThan(0);
  expect(shell.indexOf("f.__fbLoad=")).toBeLessThan(shell.indexOf('<script type="module"'));
});
