/* The full-screen photo as it opens, the Delivery fold with the box, and the bar at the foot.  node r9/rest.cjs <w>x<h> <out> */
const { chromium } = require('playwright');
const fs = require('fs');
const [size, out] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  const open = async (x) => { await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.PORT || 4816}/#${x}`); await p.waitForSelector('.ca-jewel[data-in]'); await p.waitForTimeout(700); };
  for (const x of ['navy-baguette-bracelet', 'bold-dome-huggies', 'emerald-carre-bracelet', 'prism-pear-drop-hoops', 'pearl-legacy-necklace']) {
    await open(x);
    const on = await p.evaluate(() => { const r = document.querySelector('.ca-jewel img').getBoundingClientRect(); return [r.x, r.y, r.width].map(Math.round); });
    await p.locator('.ca-jewel').first().tap({ position: { x: w * .5, y: h * .25 } }); await p.waitForTimeout(700);
    const at = await p.evaluate(() => { const i = document.querySelector('.ca-view li[data-of="close"] img'); const r = i.getBoundingClientRect(); return [r.x, r.y, r.width].map(Math.round); });
    console.log(x, 'page', on, 'photo', at, await p.locator('.ca-view__at').innerText());
    await p.screenshot({ path: `${out}/view-${x}.png` });
  }
  await open('crystal-baguette-bracelet-silver');
  const heads = await p.locator('.ca-know summary, .ca-know button[aria-expanded]').allInnerTexts(); console.log(heads);
  const fold = p.locator('.ca-know summary, .ca-know button[aria-expanded]', { hasText: 'Delivery' }).first();
  await fold.evaluate((e) => scrollTo(0, scrollY + e.getBoundingClientRect().top - 80)); await p.waitForTimeout(400); await fold.tap(); await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/delivery.png` });
  await p.evaluate(() => scrollTo(0, scrollY + innerHeight * .6)); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/delivery2.png` });
  await b.close();
})();
