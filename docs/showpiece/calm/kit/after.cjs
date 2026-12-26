/* After a stroke along the bracelet: the line that leads to its real size, and where it leads; the wrist check; the empty bag.  node r10/after.cjs <w>x<h> <out> */
const { chromium } = require('playwright');
const fs = require('fs');
const [size, out] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text()));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4816}/#navy-baguette-bracelet`);
  await p.waitForSelector('.ca-jewel[data-in]');
  await p.locator('.ca-head button').last().tap(); await p.waitForTimeout(900);
  await p.evaluate(() => Promise.all([...document.querySelectorAll('.ca-bag img')].map((i) => i.decode().catch(() => {})))); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/empty.png` });
  console.log('empty bag:', (await p.locator('.ca-bag').innerText()).replace(/\s+/g, ' ').slice(0, 120));
  await p.locator('.ca-bag .ca-x').tap(); await p.waitForTimeout(500);
  const link = p.locator('.ca-jewel__real');
  console.log('before: can be reached', await link.evaluate((e) => !e.closest('[inert]')), 'seen', await link.evaluate((e) => getComputedStyle(e).opacity));
  const r = await p.locator('.ca-jewel').boundingBox(); const y = r.y + r.height * .42;
  const touch = (type, x, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] });
  await touch('touchStart', w * .86, y); for (let i = 1; i <= 16; i++) { await touch('touchMove', w * (.86 - .72 * i / 16), y + 2); await p.waitForTimeout(16); } await touch('touchEnd');
  await p.waitForTimeout(500); await p.screenshot({ path: `${out}/just.png` });
  await p.waitForTimeout(2200); await p.screenshot({ path: `${out}/after.png` });
  console.log('after:', await p.locator('h1').innerText(), '| can be reached', await link.evaluate((e) => !e.closest('[inert]')), 'seen', await link.evaluate((e) => getComputedStyle(e).opacity), JSON.stringify(await link.boundingBox()));
  /* a stroke that begins on the line still turns the stones, and does not lead away */
  const q = await link.boundingBox(); const was = await p.locator('h1').innerText();
  await touch('touchStart', q.x + q.width - 10, q.y + 20); for (let i = 1; i <= 14; i++) { await touch('touchMove', q.x + q.width - 10 - 12 * i, q.y + 20); await p.waitForTimeout(16); } await touch('touchEnd');
  await p.waitForTimeout(1100); console.log('stroke from the line:', was, '->', await p.locator('h1').innerText(), '| scrolled', await p.evaluate(() => scrollY));
  await link.tap(); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/real.png` });
  console.log('leads to', await p.locator('.ca-real h2').evaluate((e) => Math.round(e.getBoundingClientRect().top)), 'from the top');
  await p.locator('.ca-real .ca-link').tap(); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/fit.png` });
  await b.close();
})();
