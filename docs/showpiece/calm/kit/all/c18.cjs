/* node c18.cjs <w> <h>: the header with 1, 9 and 12 pieces, the first screens and the quick add, small phones */
const { chromium } = require("playwright"); const [w, h] = process.argv.slice(2).map(Number); const U = "http://127.0.0.1:4820/";
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); const p = await c.newPage(); const W = (t) => p.waitForTimeout(t); const s = (n) => p.screenshot({ path: `r18/s${w}-${n}.png` });
  await p.goto(U); await W(1000); await s("shop"); await p.locator(".ca-put").nth(1).tap(); await W(900); await s("added");
  for (const x of ["baguette-eternity-band", "bold-nocturne-chain", "midnight-riviere-bracelet", "woven-gold-hoops"]) { await p.goto(U + "#" + x); await p.reload(); await W(900); await s(x.slice(0, 6)); }
  await p.goto(U + "#bold-nocturne-chain"); await p.reload(); await W(800); await p.locator(".ca-slides__at button").nth(1).tap(); await W(900); await s("whole"); await b.close(); })();
