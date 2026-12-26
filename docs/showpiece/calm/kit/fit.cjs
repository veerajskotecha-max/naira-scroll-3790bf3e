/* The wrist check, as it opens and with an answer. node fit.cjs <w>x<h> <out.jpg-folder> */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [size, out] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4818}/#navy-baguette-bracelet`); await p.waitForSelector('.ca-jewel[data-in]');
  await p.locator('.ca-real .ca-link').click(); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/1.png` });
  for (const [i, n] of [[0, 2], [1, 3]]) { await p.locator('.ca-fit li > button').nth(i).click(); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${n}.png` }); }
  await p.locator('.ca-fit > .ca-x').click(); await p.waitForTimeout(500); await p.locator('.ca-first .ca-buy').click(); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/4.png` });
  console.log(await p.evaluate(() => [...document.querySelectorAll('.ca-bag__rows > li')].map((e) => e.innerText.replace(/\s+/g, ' '))));
  await b.close();
})();
