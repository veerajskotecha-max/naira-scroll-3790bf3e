/* node seam.cjs <dpr>   what paints the edges between the blocks of the bag */
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +process.argv[2] || 1.5, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  await p.goto(`${process.env.URL || "http://127.0.0.1:4811/"}#navy-baguette-bracelet`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(1200);
  await p.evaluate(() => window.scrollTo(0, 1.66 * innerHeight));
  await p.waitForTimeout(1200);
  const s = await p.evaluate(() => [...document.querySelectorAll(".cl-slot:not([data-own])")].map((x) => { const r = x.getBoundingClientRect(); return [r.x + r.width * 0.4, r.y + r.height * 0.35]; }));
  for (const q of s) { await p.touchscreen.tap(...q); await p.waitForTimeout(1100); }
  await p.tap(".cl-buy");
  await p.waitForTimeout(2200);
  console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll(".cl-block")].map((e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, shadow: getComputedStyle(e).boxShadow, style: e.getAttribute("style"), kids: [...e.children].map((k) => { const s = getComputedStyle(k), q = k.getBoundingClientRect(); return [k.className, q.top, q.bottom, s.backgroundColor, s.transform, s.willChange, s.clipPath]; }) }; })), null, 1));
  await p.screenshot({ path: `out/seam-${process.argv[2] || 1.5}.png` });
  await b.close();
})();
