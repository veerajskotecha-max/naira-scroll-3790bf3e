/* The photographs side by side on the first screen of a piece of one colour, with a thumb and with keys: node slides.cjs [handle] */
const { chromium } = require('playwright');
(async () => {
  const x = process.argv[2] || 'bold-dome-huggies'; const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.setDefaultTimeout(5000);
  const ok = (n, y) => console.log(y ? 'ok  ' : 'BAD ', n); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:4814/#${x}`); await p.waitForSelector('.ca-jewel[data-in]'); await p.waitForTimeout(500);
  const cdp = await c.newCDPSession(p); const wait = (t) => p.waitForTimeout(t);
  const stroke = async (x0, y0, x1, y1, n = 10) => { const at = (x, y) => [{ x, y, id: 1 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(x0, y0) }); for (let i = 1; i <= n; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n) }); await wait(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const now = () => p.evaluate(() => [...document.querySelectorAll('.ca-slides__at button')].findIndex((e) => e.hasAttribute('aria-current')));
  const seen = (n) => p.evaluate((n) => { const i = document.querySelectorAll('.ca-slides img')[n]; const r = i?.getBoundingClientRect(); return !!i && i.naturalWidth > 0 && getComputedStyle(i).opacity === '1' && r.left < 380 && r.right > 10; }, n);
  ok('begins with the close-up', (await now()) === 0 && (await seen(0)));
  await stroke(320, 330, 60, 336); await wait(700); ok('a swipe shows her wearing it', (await now()) === 1 && (await seen(1))); await p.screenshot({ path: 'slides-2.png' });
  await p.touchscreen.tap(195, 300); await wait(700); ok('a tap opens that photograph', /2 \/ 3/.test(await p.textContent('.ca-view__at'))); await p.goBack(); await wait(500); ok('Back closes it', !(await p.locator('.ca-view').count()));
  await stroke(320, 330, 60, 330); await wait(700); ok('another swipe, the whole piece', (await now()) === 2 && (await seen(2))); await p.screenshot({ path: 'slides-3.png' });
  await stroke(320, 330, 60, 330); await wait(600); ok('no further', (await now()) === 2);
  await p.locator('.ca-slides__at button').first().tap(); await wait(800); ok('a line under it leads back', (await now()) === 0);
  await stroke(195, 420, 200, 160); await wait(700); ok('a stroke upwards moves the page', (await p.evaluate(() => scrollY)) > 100 && (await now()) === 0);
  await p.evaluate(() => scrollTo(0, 0)); await wait(200);
  await p.locator('.ca-first .ca-link').tap(); await wait(1100); ok('its measure leads to the ruler', await p.evaluate(() => { const t = document.querySelector('.ca-real h2').getBoundingClientRect().top; return t > 20 && t < 200; })); await p.screenshot({ path: 'slides-4.png' });
  await b.close();
})();
