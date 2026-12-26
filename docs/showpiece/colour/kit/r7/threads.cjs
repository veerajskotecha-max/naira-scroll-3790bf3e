/* node r7/threads.cjs <out folder> <w>x<h> <dpr> <handle,…> [port]   whole pages in steps, for threads.py to look for one-pixel lines */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, size, dpr, handles, port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const handle of handles.split(",")) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +dpr, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    await p.goto(`http://127.0.0.1:${port}/#${handle}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(700);
    const end = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const from = Math.round(h * 1.62);
    let n = 0;
    for (let y = from; ; y += h - 150.3) {
      await p.evaluate((t) => scrollTo({ top: t, behavior: "instant" }), Math.min(y, end));
      await p.waitForTimeout(n < 3 ? 1500 : 900);
      await p.screenshot({ path: `${out}/${handle}-${dpr}-${String(n++).padStart(2, "0")}.png` });
      if (y >= end) break;
    }
    await c.close();
  }
  await b.close();
})();
