const { chromium } = require('playwright');
const path = require('path');
const { guard } = require('./sp.cjs');
(async () => {
  const b = await chromium.launch();
  const errors = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 1080 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await guard(page, errors);
  await page.goto('http://127.0.0.1:8098/jewellery/baguette-eternity-band?look=c', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(__dirname, 'stills', 'c-pdp.png') });
  console.log('c-pdp', JSON.stringify(errors));
  await b.close();
})();
