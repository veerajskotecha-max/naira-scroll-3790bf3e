/* The bag with one piece, two, three and four; and "Wear it with" as she comes to it.  node r9/bag.cjs <w>x<h> <out> [handle] */
const { chromium } = require('playwright');
const fs = require('fs');
const [size, out, first = 'silver'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4816}/#${first === 'silver' ? 'crystal-baguette-bracelet-silver' : first}`);
  await p.waitForSelector('.ca-jewel[data-in]');
  await p.locator('.ca-wear .ca-lines').evaluate((e) => scrollTo(0, scrollY + e.closest('.ca-wear').getBoundingClientRect().top - 60));
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/wear.png` });
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForTimeout(300);
  await p.locator('.ca-first .ca-buy').click();
  for (let n = 1; n < 6; n++) {
    await p.waitForTimeout(1100);
    await p.screenshot({ path: `${out}/bag${n}.png` });
    console.log(n, (await p.locator('.ca-bag footer').innerText()).replace(/\s+/g, ' '), '| offers:', await p.locator('.ca-next li').count(), '|', await p.locator('.ca-next h3').innerText().catch(() => '-'), '| rows', await p.locator('.ca-bag__rows > li').count(), '| room', await p.locator('.ca-bag__scroll').evaluate((e) => `${e.clientHeight} of ${e.scrollHeight}`));
    if (!(await p.locator('.ca-next li').count())) break;
    await p.locator('.ca-next li button').nth(n === 1 ? 1 : 0).click();
  }
  await b.close();
})();
