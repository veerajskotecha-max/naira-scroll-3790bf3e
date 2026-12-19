// Look c: swipeable photos on a card, colour fade, the transition after tuning. Guarded: nothing is written.
const { chromium } = require('playwright');
const path = require('path');
const { guard } = require('./sp.cjs');
const base = 'http://127.0.0.1:8098';
const OUT = path.join(__dirname, 'shots', 'sp');
(async () => {
  const errors = [];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36' });
  const page = await ctx.newPage();
  const imgs = [];
  page.on('request', (r) => { if (r.resourceType() === 'image' && /cdn\.shopify\.com/.test(r.url())) imgs.push(r.url()); });
  await guard(page, errors);
  await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2500);
  const before = imgs.length;
  const info = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.sp-card')];
    return { cards: cards.length, strips: cards.filter((c) => c.querySelector('.sp-strip')).length, parts: cards.slice(0, 8).map((c) => c.querySelectorAll('.sp-line i').length), slideImgs: document.querySelectorAll('.sp-strip .sp-slide:not(:first-child) img').length, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  console.log('grid', JSON.stringify(info), 'shop photos asked for at load', before);
  // swipe the first card that has a strip
  const idx = await page.evaluate(() => [...document.querySelectorAll('.sp-card')].findIndex((c) => c.querySelector('.sp-strip')));
  const card = page.locator('.sp-card').nth(idx);
  const box = await card.locator('.sp-strip').boundingBox();
  console.log('swiping card', idx, JSON.stringify(box));
  const client = await ctx.newCDPSession(page);
  const swipe = async (fromX, toX, y) => {
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fromX, y }] });
    const steps = 8;
    for (let i = 1; i <= steps; i += 1) { await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: fromX + ((toX - fromX) * i) / steps, y }] }); await page.waitForTimeout(16); }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipe(box.x + box.width - 20, box.x + 20, box.y + box.height / 2);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(OUT, 'f-swipe-mid.png') });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, 'f-swipe-2.png') });
  console.log('after swipe', JSON.stringify(await card.evaluate((c) => ({ left: c.querySelector('.sp-strip').scrollLeft, on: [...c.querySelectorAll('.sp-line i')].map((i) => i.hasAttribute('data-on')), imgs: c.querySelectorAll('.sp-strip img').length, loaded: [...c.querySelectorAll('.sp-strip img')].map((i) => i.complete && i.naturalWidth > 0) }))), 'more shop photos asked for', imgs.length - before);
  console.log('page scrolled sideways?', await page.evaluate(() => [Math.round(scrollX), Math.round(scrollY)]));
  // a vertical drag starting on a card must scroll the page, not arm the strip
  const before2 = imgs.length;
  const other = page.locator('.sp-card').nth(idx + 1);
  const ob = await other.boundingBox();
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: ob.x + 60, y: ob.y + 120 }] });
  for (let i = 1; i <= 8; i += 1) { await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: ob.x + 60, y: ob.y + 120 - i * 30 }] }); await page.waitForTimeout(16); }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(900);
  console.log('after a vertical drag: scrollY', await page.evaluate(() => Math.round(scrollY)), 'slide photos in page', await page.evaluate(() => document.querySelectorAll('.sp-strip .sp-slide:not(:first-child) img').length));
  // open the swiped card from its second photograph
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(500);
  await card.locator('a[aria-label^="View "]').first().tap();
  await page.waitForTimeout(2400);
  await page.screenshot({ path: path.join(OUT, 'f-pdp-after-swipe.png') });
  console.log('pdp', JSON.stringify(await page.evaluate(() => ({ path: location.pathname, bg: (document.querySelector('[data-sp-photo]') || { style: {} }).style.background ? 'card photo behind' : 'none', sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth }))));
  console.log('errors', JSON.stringify(errors));
  await b.close();
})();
