/* The whole page, screen by screen: node strip.cjs <w>x<h> <out.png> [handle] [scale] */
const { chromium } = require('playwright');
(async () => {
  const [size, out, x = '', k = 2] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +k, isMobile: w < 700, hasTouch: w < 700 });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text()));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
  await p.waitForSelector('.ca-jewel[data-in]');
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h * .7) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(110); }
  await p.waitForTimeout(500);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(350);
  await p.screenshot({ path: out, fullPage: true });
  console.log(H, 'high', (H / h).toFixed(1), 'screens;', await p.evaluate(() => document.documentElement.scrollWidth), 'wide');
  await b.close();
})();
