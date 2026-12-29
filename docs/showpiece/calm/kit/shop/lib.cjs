// The shop's own build in a browser as a shopper sees it: a made-up cart, nothing reported, no checkout opened.
const { chromium } = require('playwright');
const { guard } = require('S/study/sp.cjs');
const PORT = process.env.AT || 4841;
const BASE = process.env.BASE || `http://127.0.0.1:${PORT}`; // BASE=https://nairaflore.com : the live shop, looked at only (never with the parts that tap Buy now or Checkout)
exports.BASE = BASE;
exports.PORT = PORT;
exports.start = async (w, h, opts = {}) => {
  const b = opts.browser || (await chromium.launch());
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: w < 900, hasTouch: w < 900, reducedMotion: opts.calm ? 'reduce' : 'no-preference' });
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const page = await c.newPage();
  const errors = [];
  const asked = []; // checkout or cart addresses the page tried to open
  page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED|net::/.test(m.text()) && errors.push('console: ' + m.text().slice(0, 300) + ' ' + (m.location()?.url || '')));
  page.on('request', (r) => /checkouts?\/|cart\/c\//.test(r.url()) && asked.push(r.url().slice(0, 120)));
  await guard(page, errors, { cartDelay: opts.delay ?? 250 });
  await page.route(/supabase\.co\/storage\/v1\/object\/sign/, (r) => r.continue());
  /* Should anything ever lead to a checkout address, it ends here. */
  await page.route(/payments\.nairaflore\.com|\/checkouts?\//, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>made-up checkout</h1>' }));
  const go = async (path) => { await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 45000 }); await page.waitForSelector('h1', { state: 'attached', timeout: 15000 });
    /* the program itself, not only the saved page it takes over from */
    await page.waitForFunction(() => { const e = document.getElementById('root')?.firstElementChild; return e && Object.keys(e).some((k) => k.startsWith('__react')); }, null, { timeout: 15000 }); await page.waitForTimeout(700); };
  return { b, c, page, errors, asked, go, close: () => (opts.browser ? c.close() : b.close()) };
};
let bad = 0, good = 0;
exports.ok = (name, is, more = '') => { if (is) good += 1; else { bad += 1; console.log('  NOT:', name, more); } };
exports.sum = (name) => console.log(`${name}: ${good} right, ${bad} wrong`);
