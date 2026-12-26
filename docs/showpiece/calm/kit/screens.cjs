/* A page as a thumb sees it, one screen after the other: node screens.cjs <w>x<h> <out folder> <handle> [step] */
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [size, out, x, step = 0.86] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
  await p.waitForSelector('.ca-jewel[data-in]');
  await p.waitForTimeout(600);
  const H = await p.evaluate(() => document.scrollingElement.scrollHeight);
  let n = 0;
  for (let y = 0; y < H - h * 0.3; y += h * step) {
    await p.evaluate((y) => scrollTo(0, y), y);
    await p.waitForTimeout(y ? 520 : 100);
    await p.screenshot({ path: `${out}/${String(n++).padStart(2, '0')}.png` });
  }
  console.log(n, 'screens');
  await b.close();
})();
