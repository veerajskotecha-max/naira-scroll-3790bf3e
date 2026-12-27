// pictures at any width: AT=port node r24/wide.cjs <w> <h> <out> <address...>  (whole page if FULL=1)
const { chromium } = require("playwright");
const [w, h, out, ...of] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR || 1) }); const p = await c.newPage();
  const bad = []; p.on("pageerror", (e) => bad.push(e.message)); p.on("requestfailed", (r) => bad.push(r.url()));
  for (const a of of) {
    await p.goto("about:blank"); await p.goto(`http://127.0.0.1:${process.env.AT || 4823}/${a === "all" ? "" : "#" + a}`); await p.waitForTimeout(1500);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (process.env.FULL) { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(130); } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500); }
    await p.screenshot({ path: `${out}/${a}-${w}.png`, fullPage: !!process.env.FULL }); console.log(a, w, "over", over);
  }
  console.log("errors", bad.length, bad.slice(0, 4)); await b.close();
})();
