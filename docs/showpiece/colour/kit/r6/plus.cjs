/* node r6/plus.cjs <w>x<h> <wait ms between taps> <handle,…> [port] : taps the plus of each strip quickly one after the other. Where does the tap land, and does the page stay? */
const { chromium } = require("playwright");
const [size, gap, handles, port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const n of handles.split(",")) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    p.on("pageerror", (e) => console.log(n, e.message));
    await p.goto(`http://127.0.0.1:${port}/#${n}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(600);
    await p.evaluate(() => scrollTo({ top: 1.66 * innerHeight, behavior: "instant" }));
    await p.waitForTimeout(1100);
    const log = [];
    for (let k = 0; k < 2; k++) {
      const el = (await p.$$(".cl-slide[data-now]:not([data-on]) .cl-take"))[0];
      if (!el) { log.push("no plus left"); break; }
      const r = await el.boundingBox();
      const at = [r.x + r.width / 2, r.y + r.height / 2];
      const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); const q = e.closest("a,button"); return [(q ?? e).className?.toString?.().slice(0, 60), (q ?? e).getAttribute?.("aria-label")]; }, at);
      log.push(`${Math.round(at[0])},${Math.round(at[1])} of ${h} -> ${hit.join(" / ")}`);
      await p.touchscreen.tap(...at);
      await p.waitForTimeout(+gap);
    }
    await p.waitForTimeout(1200);
    log.push("now at " + (await p.evaluate(() => location.hash)), "worn: " + !!(await p.$(".cl-worn[data-still]")));
    console.log(n, "\n  ", log.join("\n   "));
    await c.close();
  }
  await b.close();
};
main();
