/* node count.cjs   the stones running past, a picture every 300 ms, and what the number says at the end */
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:4811/#noir-baguette-bracelet");
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const r = document.querySelector(".cl-count").getBoundingClientRect(); scrollTo(0, scrollY + r.top - 180); });
  const said = [];
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(260); said.push(await p.evaluate(() => document.querySelector(".cl-count .cl-big").textContent)); if (i % 2 === 0) await p.screenshot({ path: `out/count-${i}.png` }); }
  await p.waitForTimeout(1500);
  said.push(await p.evaluate(() => document.querySelector(".cl-count .cl-big").textContent));
  await p.screenshot({ path: "out/count-9.png" });
  console.log(said.join(" "));
  await b.close();
})();
