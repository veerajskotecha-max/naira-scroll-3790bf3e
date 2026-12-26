/* Some parts of some pages, each as one picture. node parts.cjs <w>x<h> <folder> <handle>:<part>[,<part>] … */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [size, out, ...want] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  for (const x of want) { const [hd, parts] = x.split(':'); await p.goto(`http://127.0.0.1:${process.env.PORT || 4818}/#${hd}`); await p.waitForSelector('.ca-jewel[data-in]');
    for (const s of parts.split(',')) { const e = p.locator('.ca-' + s).first(); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await e.screenshot({ path: `${out}/${hd.split('-')[0]}-${s}.png` }); } }
  await b.close();
})();
