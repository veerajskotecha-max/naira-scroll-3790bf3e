// node ship/old.cjs <w>x<h> <out> <path> ...   the shop's other pages, with the new bag opened over them
const { start } = require('./lib.cjs'); const { chromium } = require('playwright');
(async () => { const [size, out, ...paths] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); const browser = await chromium.launch();
  await Promise.all(paths.map(async (path, i) => { const { page: p, go, close, errors } = await start(w, h, { browser, calm: true });
    await go(path); await p.waitForTimeout(3400); await p.screenshot({ path: `${out}-${i}a.png` });
    const b = p.locator('header button[aria-label*="bag" i]:visible, header button[aria-label*="cart" i]:visible').first(); await b.click(); await p.waitForTimeout(900); await p.screenshot({ path: `${out}-${i}b.png` });
    const there = await p.evaluate(() => [!!document.querySelector('.ca-bag'), document.documentElement.className, document.title]);
    await p.locator('.ca-bag .ca-put:visible, .ca-bag button:visible', { hasText: /^Add to bag$/ }).first().click().catch(() => {}); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}-${i}c.png` });
    await p.goBack(); await p.waitForTimeout(700); console.log(path, there, 'closed:', !(await p.locator('.ca-bag:visible').count()), await p.evaluate(() => location.pathname), errors.length ? errors.slice(0, 3) : 'no errors'); await close(); }));
  await browser.close(); })();
