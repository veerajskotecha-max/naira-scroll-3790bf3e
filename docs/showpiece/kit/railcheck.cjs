// One targeted check of the colour row at several phone widths (guarded, read only).
const { chromium } = require('playwright');
const path = require('path');
const { guard } = require('./sp.cjs');
(async () => {
  const b = await chromium.launch();
  for (const w of [320, 360, 375, 384, 390, 393, 412, 430]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await guard(page, [], { cartDelay: 120 });
    await page.goto('http://127.0.0.1:8098/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(1800);
    const f = await page.evaluate(() => {
      const rail = document.querySelector('.sp-rail'); const r = rail.getBoundingClientRect();
      const bs = [...rail.querySelectorAll('button')].map((x) => x.getBoundingClientRect());
      const cut = bs.find((q) => q.right > innerWidth + 0.5 && q.left < innerWidth);
      const key = document.querySelector('.lk-offerkey').getBoundingClientRect();
      return { railBox: [r.left, r.right], w: bs[0].width, full: bs.filter((q) => q.right <= innerWidth + 0.5).length, cutVisible: cut ? +(innerWidth - cut.left).toFixed(1) : null, scrollW: document.documentElement.scrollWidth, offerKeyH: key.height, firstPhotoTop: document.querySelector('.sp-card .sp-photo').getBoundingClientRect().top };
    });
    console.log(w, JSON.stringify(f));
    if (w === 390 || w === 360) await page.screenshot({ path: path.join(__dirname, 'crit4', `z-rail-fixed-${w}.png`), clip: { x: 0, y: 150, width: w, height: 110 } });
    if (w === 390) { await page.evaluate(() => { const rail = document.querySelector('.sp-rail'); rail.scrollLeft = rail.scrollWidth; }); await page.waitForTimeout(300); await page.screenshot({ path: path.join(__dirname, 'crit4', 'z-rail-fixed-390-end.png'), clip: { x: 0, y: 150, width: w, height: 110 } }); }
    await ctx.close();
  }
  await b.close();
})();
