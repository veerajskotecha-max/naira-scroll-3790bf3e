// node ship/long.cjs <w>x<h> <out> <port>:<path> ...   the whole page, scrolled through once so that everything has come
const { chromium } = require('playwright');
const { guard } = require('S/study/sp.cjs');
(async () => {
  const [size, out, ...specs] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch();
  await Promise.all(specs.map(async (spec, n) => {
    const i = spec.indexOf(':');
    const [port, path] = [spec.slice(0, i), spec.slice(i + 1)];
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, reducedMotion: 'reduce' });
    await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    const page = await c.newPage();
    const errors = [];
    await guard(page, errors);
    await page.route(/supabase\.co\/storage\/v1\/object\/sign/, (r) => r.continue()); // only asks for the address of a film, as every visit does
    await page.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    await page.waitForTimeout(1500);
    for (let y = 0; y < (await page.evaluate(() => document.documentElement.scrollHeight)) && y < 9000; y += h * 0.7) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(160); }
    await page.waitForTimeout(500);
    const parts = await page.evaluate(() => [...document.querySelectorAll('.ca main > *, .ca-foot, .ca-reads')].map((e) => `${e.tagName.toLowerCase()}.${e.className} ${Math.round(e.getBoundingClientRect().height)} ${(e.querySelector('h2,h1')?.innerText || '').replace(/\n/g, ' ').slice(0, 40)}`));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${out}-${n}.png`, fullPage: true });
    console.log(`== ${spec}`, errors.join(' | ')); console.log(parts.join('\n'));
    await c.close();
  }));
  await b.close();
})();
