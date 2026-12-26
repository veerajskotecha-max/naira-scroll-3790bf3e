/* The set photo of a page with each of its first earrings: node ears.cjs <handle> <n> <out.jpg> */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => {
  const [x, n, out] = process.argv.slice(2); const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); const p = await c.newPage();
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`); await p.waitForSelector('.ca-jewel[data-in]'); await p.locator('.ca-three').scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
  fs.mkdirSync('ears', { recursive: true }); const shots = [];
  for (let i = 0; i < +n; i++) { const el = p.locator('.ca-row').first().locator('button').nth(i); await el.tap(); await p.waitForTimeout(900); const f = `ears/${x}-${i}.png`; await p.locator('.ca-three').screenshot({ path: f }); shots.push(f); }
  await b.close(); console.log(execFileSync('python3', ['sheet.py', out, String(Math.min(4, +n)), '600', ...shots]).toString());
})();
