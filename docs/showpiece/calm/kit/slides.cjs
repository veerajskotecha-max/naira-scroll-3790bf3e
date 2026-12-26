/* The first screen of a piece of one colour, its close-up and its real size side by side, with a thumb and with keys: node slides.cjs [handle] */
const { chromium } = require('playwright');
(async () => {
  const x = process.argv[2] || 'bold-dome-huggies'; const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.setDefaultTimeout(5000);
  let bad = 0; const ok = (n, y) => { if (!y) bad++; console.log(y ? 'ok  ' : 'BAD ', n); }; p.on('pageerror', (e) => ok('ERR ' + e.message, false));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`); await p.waitForSelector('.ca-jewel[data-in]'); await p.waitForTimeout(500);
  const cdp = await c.newCDPSession(p); const wait = (t) => p.waitForTimeout(t);
  const stroke = async (x0, y0, x1, y1, n = 10) => { const at = (x, y) => [{ x, y, id: 1 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(x0, y0) }); for (let i = 1; i <= n; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n) }); await wait(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const now = () => p.evaluate(() => [...document.querySelectorAll('.ca-slides__at button')].findIndex((e) => e.hasAttribute('aria-current')));
  const seen = (n) => p.evaluate((n) => { const i = document.querySelectorAll('.ca-slides img')[n]; const r = i?.getBoundingClientRect(); return !!i && i.naturalWidth > 0 && getComputedStyle(i).opacity === '1' && r.left < 380 && r.right > 10; }, n);
  /* how wide the piece stands on the ruler, in the ruler's own centimetres, against what the shop says */
  const true_ = () => p.evaluate(() => { const box = document.querySelector('.ca-slides .ca-ruler'); const img = box.querySelector('img').getBoundingClientRect(); const li = box.querySelectorAll('ol li'); const left = (e) => parseFloat(getComputedStyle(e).left); const cm = (left(li[li.length - 1]) - left(li[0])) / (li.length - 1); const is = getComputedStyle(box).getPropertyValue('--cms'); return { stands: +((img.width) / cm).toFixed(2), says: +is }; });
  ok('begins with the close-up', (await now()) === 0 && (await seen(0)));
  await stroke(320, 330, 60, 336); await wait(900); ok('a swipe leads to its real size', (await now()) === 1 && (await seen(1)));
  const t = await true_(); ok(`there it is ${t.stands} cm wide on the ruler, as the shop says (${t.says})`, Math.abs(t.stands - t.says) < 0.06); await p.screenshot({ path: 'slides-2.png' });
  await p.touchscreen.tap(195, 300); await wait(700); ok('a tap opens the photograph of the whole piece', /3 \/ 3/.test(await p.textContent('.ca-view__at'))); await p.goBack(); await wait(500); ok('Back closes it', !(await p.locator('.ca-view').count()));
  await stroke(320, 330, 60, 330); await wait(600); ok('no further', (await now()) === 1);
  await p.locator('.ca-slides__at button').first().tap(); await wait(900); ok('the words under it lead back', (await now()) === 0);
  await p.touchscreen.tap(195, 300); await wait(700); ok('a tap opens the close-up', /1 \/ 3/.test(await p.textContent('.ca-view__at'))); await p.goBack(); await wait(500);
  await p.locator('.ca-first .ca-link').tap(); await wait(1000); ok('its measure leads to the real size', (await now()) === 1 && (await p.evaluate(() => scrollY)) < 5);
  await p.locator('.ca-slides__at button').first().tap(); await wait(900);
  await stroke(195, 420, 200, 160); await wait(700); ok('a stroke upwards moves the page', (await p.evaluate(() => scrollY)) > 100 && (await now()) === 0);
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
