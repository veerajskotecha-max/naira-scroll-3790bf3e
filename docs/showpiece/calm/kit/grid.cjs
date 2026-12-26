/* The rows of other pieces and the menu: node grid.cjs <w>x<h> <out.jpg> */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => {
  const [size, out] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage();
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#bold-dome-huggies`); await p.waitForSelector('.ca-jewel[data-in]'); fs.mkdirSync('grid', { recursive: true }); const shots = []; const shot = async (n) => { const f = `grid/${size}-${n}.png`; await p.screenshot({ path: f }); shots.push(f); };
  await p.locator('.ca-grid').last().evaluate((e) => scrollTo(0, scrollY + e.getBoundingClientRect().top - 90)); await p.waitForTimeout(700); await shot(1);
  await p.evaluate((h) => scrollBy(0, h * 0.7), h); await p.waitForTimeout(500); await shot(2);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.locator('.ca-head button').first().tap(); await p.waitForTimeout(800); await shot(3);
  await p.evaluate(() => { const e = [...document.querySelectorAll('.ca-over, .ca-over *')].find((e) => e.scrollHeight > e.clientHeight + 100 && /auto|scroll/.test(getComputedStyle(e).overflowY)); e?.scrollBy(0, 640); }); await p.waitForTimeout(500); await shot(4);
  await b.close(); console.log(execFileSync('python3', ['sheet.py', out, '4', '600', ...shots]).toString());
})();
