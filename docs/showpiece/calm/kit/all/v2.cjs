const { chromium } = require("playwright"); const U = "http://127.0.0.1:4820/";
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }); const p = await c.newPage(); let i = 0;
  for (const h of process.argv.slice(2)) { await p.goto("about:blank"); await p.goto(U + "#" + h); await p.waitForTimeout(1300); await p.screenshot({ path: `q/w-${i++}.png` }); } await b.close(); })();
