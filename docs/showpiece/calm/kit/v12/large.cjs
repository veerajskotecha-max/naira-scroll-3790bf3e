/* AT=4822 node r22/big.cjs <out> <handles…> : the try-on, large */
const { chromium } = require("playwright"); const [out, ...hs] = process.argv.slice(2); require("fs").mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  await Promise.all(hs.map(async (h) => { const p = await c.newPage(); await p.goto(`http://127.0.0.1:${process.env.AT || 4822}/#${h}`); await p.waitForTimeout(1500); const t = p.locator(".ca-three").first(); await t.scrollIntoViewIfNeeded(); await p.waitForTimeout(2800); await t.screenshot({ path: `${out}/${h}.png` }); })); await b.close(); })();
