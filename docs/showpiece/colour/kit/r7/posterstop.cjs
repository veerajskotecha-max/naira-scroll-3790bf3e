/* node r7/posterstop.cjs [handle] [w]x[h] [port]   what ends the poster, and what the tap that ends it must not press; and the poster with reduced motion */
const { chromium } = require("playwright");
const [handle = "navy-baguette-bracelet", size = "390x844", port = "4813"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const OPEN = ".cl-slot:not([data-own]) .cl-slide[data-now]:not([data-on]) .cl-take";
const say = [];
const check = (what, ok, more = "") => say.push(`${ok ? "ok  " : "BAD "} ${what} ${more}`);

const start = async (b, reducedMotion = "no-preference") => {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, reducedMotion });
  const p = await c.newPage();
  p.on("pageerror", (e) => say.push("BAD  page error " + e));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForTimeout(2000);
  await p.evaluate(() => window.scrollTo({ top: innerHeight * 1.66, behavior: "instant" }));
  await p.waitForTimeout(1500);
  await (await p.$$(OPEN))[0].tap({ force: true });
  await p.waitForTimeout(1400);
  await (await p.$$(OPEN))[0].tap({ force: true });
  return [c, p];
};
const state = (p) => p.evaluate(() => document.querySelector(".cl").dataset.poster ?? "");
const bag = (p) => p.evaluate(() => !!document.querySelector(".cl-bag[data-open], .cl-bag:not([hidden])[data-on], .cl-bag[aria-hidden=false]") || !!document.querySelector("[role=dialog]"));

const main = async () => {
  const b = await chromium.launch();
  /* By itself. */
  {
    const [c, p] = await start(b);
    await p.waitForTimeout(700);
    check("it comes by itself", (await state(p)) === "stands", await state(p));
    const t = Date.now();
    await p.waitForFunction(() => !document.querySelector(".cl").dataset.poster, null, { timeout: 9000 });
    check("and leaves by itself", true, `after ${((Date.now() - t) / 1000 + 0.7).toFixed(1)} s`);
    await p.waitForTimeout(500);
    /* The dock is back, and works. */
    const dock = await p.evaluate(() => { const s = getComputedStyle(document.querySelector(".cl-dock")); return [s.opacity, s.pointerEvents]; });
    check("the dock is back", dock[0] === "1" && dock[1] !== "none", dock.join(" "));
    /* Another ear piece: no poster, she only changes. */
    const tab = await p.$$(".cl-worn__foot button");
    if (tab[0]) {
      await tab[0].tap();
      await p.waitForTimeout(500);
      const other = await p.$$(".cl-worn__rail button[aria-pressed=false], .cl-worn [aria-pressed=false]");
      if (other[0]) {
        await other[0].tap();
        await p.waitForTimeout(900);
        check("a change of a piece brings none", (await state(p)) === "");
      }
    }
    await c.close();
  }
  /* A thumb on the place of the button. */
  for (const [name, act] of [
    ["a tap where Add all 3 is", async (p) => p.touchscreen.tap(W - 80, H - 40)],
    ["a tap on her", async (p) => p.touchscreen.tap(W / 2, H / 3)],
    ["a scroll", async (p) => p.evaluate(() => window.scrollBy({ top: 40, behavior: "instant" }))],
    ["a key", async (p) => p.keyboard.press("ArrowDown")],
  ]) {
    const [c, p] = await start(b);
    await p.waitForFunction(() => document.querySelector(".cl").dataset.poster === "stands", null, { timeout: 6000 }).catch(() => {});
    await p.waitForTimeout(900);
    const was = await state(p);
    await act(p);
    await p.waitForTimeout(120);
    const soon = await state(p);
    await p.waitForTimeout(900);
    const then = await state(p);
    check(`${name} ends it at once`, was === "stands" && soon !== "stands" && then === "", `${was} > ${soon} > ${then}`);
    if (name.includes("Add")) {
      const had = await p.evaluate(() => [...document.querySelectorAll("button")].filter((x) => /Checkout/.test(x.textContent) && x.getBoundingClientRect().width && x.getBoundingClientRect().top < innerHeight && x.getBoundingClientRect().left < innerWidth).length);
      check("and adds nothing", !had, `${had}`);
    }
    await c.close();
  }
  /* Reduced motion. */
  {
    const [c, p] = await start(b, "reduce");
    await p.waitForTimeout(1200);
    check("reduced motion: none by itself", (await state(p)) === "");
    const at = await p.evaluate(() => {
      const r = document.querySelector(".cl-worn").getBoundingClientRect();
      const rings = [...document.querySelectorAll(".cl-worn__ring")].map((e) => e.getBoundingClientRect()).map((q) => [q.x + q.width / 2, q.y + q.height / 2]);
      let best = [0];
      for (let x = r.left + 20; x < r.right - 20; x += 12) for (let y = r.top + 16; y < r.bottom - 70; y += 12) {
        const d = Math.min(...rings.map(([a, d2]) => Math.hypot(a - x, d2 - y)));
        if (d > best[0]) best = [d, x, y];
      }
      return best.slice(1);
    });
    await p.touchscreen.tap(...at);
    await p.waitForTimeout(500);
    check("reduced motion: a tap brings it, standing", (await state(p)) === "stands");
    await p.screenshot({ path: "r7/ck/poster-reduced.png" });
    await p.touchscreen.tap(W / 2, H / 3);
    await p.waitForTimeout(400);
    check("reduced motion: and takes it away", (await state(p)) === "");
    await c.close();
  }
  await b.close();
  console.log(say.join("\n"));
};
main();
