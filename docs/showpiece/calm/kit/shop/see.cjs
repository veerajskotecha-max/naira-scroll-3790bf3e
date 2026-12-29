// node ship/see.cjs <out prefix> <port> <w>x<h> <path>[@y] ...   pictures of the shop's own build, as a shopper sees it
const { chromium } = require('playwright');
const { guard } = require('S/study/sp.cjs');
(async () => {
  const [out, port, size, ...paths] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: w < 700, hasTouch: w < 700, reducedMotion: process.env.CALM ? 'reduce' : 'no-preference' });
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  let n = 0;
  for (const spec of paths) {
    const [path, y] = spec.split('@');
    const page = await c.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED/.test(m.text()) && errors.push('console: ' + m.text().slice(0, 300)));
    page.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.url().slice(0, 140)));
    await guard(page, errors);
    await page.route(/supabase\.co\/storage\/v1\/object\/sign/, (r) => r.continue()); // only asks for the address of a film, as every visit does
    const t = Date.now();
    await page.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1', { timeout: 15000 }).catch(() => errors.push('no h1'));
    const at = Date.now() - t;
    await page.waitForTimeout(Number(process.env.WAIT || 1800));
    if (y) { await page.evaluate((y) => window.scrollTo(0, y), Number(y)); await page.waitForTimeout(900); }
    const f = `${out}-${n++}.png`;
    await page.screenshot({ path: f });
    const info = await page.evaluate(() => ({ title: document.title, h1: document.querySelector('h1')?.innerText, wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight, html: document.documentElement.className, at: location.pathname + location.search }));
    console.log(f, at + 'ms', JSON.stringify(info), errors.length ? '\n   ' + [...new Set(errors)].slice(0, 6).join('\n   ') : 'no errors');
    await page.close();
  }
  await b.close();
})();
