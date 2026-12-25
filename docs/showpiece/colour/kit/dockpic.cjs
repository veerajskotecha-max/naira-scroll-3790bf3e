/* node dockpic.cjs   the bar at the foot with three pieces in the bag, on two widths, on a dark and on a light page */
const { chromium } = require("playwright");
const URL = process.env.URL || "http://127.0.0.1:4811/";
(async () => {
  const b = await chromium.launch();
  for (const w of [360, 390]) {
    const c = await b.newContext({ viewport: { width: w, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    await p.goto(`${URL}#navy-baguette-bracelet`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(500);
    await p.tap(".cl-buy");
    for (const k of [1, 2]) {
      await p.waitForTimeout(1000);
      await (await p.$(".cl-ideas li button")).tap();
    }
    await p.waitForTimeout(1000);
    await p.tap(".cl-bag .cl-x");
    for (const h of ["two-tone-heart-snake-chain", "pearl-legacy-necklace"]) {
      await p.evaluate((x) => { location.hash = x; }, h);
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `out/dock-${w}-${h.slice(0, 5)}.png` });
    }
    await c.close();
  }
  await b.close();
})();
