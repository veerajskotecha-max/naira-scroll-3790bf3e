/* node r7/fadeline.cjs <out.png> <handle> [port] [dpr]   where her photo behind the rating ends: a strip of the page, enlarged */
const { chromium } = require("playwright");
const [out, handle, port = "4813", dpr = "3"] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +dpr, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  await p.goto(`http://127.0.0.1:${port}/#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.evaluate(() => scrollTo({ top: document.querySelector(".cl-said__her").getBoundingClientRect().bottom + scrollY - 500, behavior: "instant" }));
  await p.waitForTimeout(1500);
  const y = await p.evaluate(() => document.querySelector(".cl-said__her").getBoundingClientRect().bottom);
  await p.screenshot({ path: out, clip: { x: 0, y: Math.round(y) - 30, width: 390, height: 40 } });
  console.log(handle, "ends at", y);
  await b.close();
})();
