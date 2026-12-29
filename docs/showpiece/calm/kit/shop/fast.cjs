// node ship/fast.cjs <w>x<h>   an impatient thumb on a slow connection, and a shop that says no. Made-up cart, the partner's script replaced by our own lines.
const { start, ok, sum } = require('./lib.cjs'); const { chromium } = require('playwright');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number); const wait = (p, ms) => p.waitForTimeout(ms);
const STUB = 'window.__paid = window.__paid || []; window.shiprocketCheckoutEvents = { buyDirect: function (p) { window.__paid.push(p); } };';
const partner = async (p) => p.route(/pickrr\.com/, (r) => (/shopify\.js/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', body: STUB }) : r.fulfill({ status: 200, contentType: 'text/css', body: '' })));
const paid = (p) => p.evaluate(() => window.__paid || []);
const text = (p, sel) => p.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, ' ') || '', sel);
const until = async (p, f, ms = 14000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await f()) return true; await wait(p, 150); } return false; };
const PARTS = {
  async three({ page: p, go }) {
    await partner(p); await go('/jewellery'); await wait(p, 1500); const puts = p.locator('.ca-tiles .ca-put:visible', { hasText: /^Add to bag$/ });
    const names = []; for (let i = 0; i < 3; i++) { const b = puts.first(); names.push(await b.evaluate((e) => e.closest('.ca-tile').querySelector('.ca-tile__open')?.getAttribute('aria-label') || e.closest('.ca-tile').innerText.split('\n')[0])); await b.click(); await wait(p, 90); }
    await p.evaluate(() => window.scrollTo(0, 0)); await wait(p, 200); await p.locator('.ca-head__bag:visible').click(); await wait(p, 350); ok('all three show at once', (await p.locator('.ca-bag ul li, .ca-bag [class*=line]').count()) >= 3, await text(p, '.ca-bag'));
    await p.locator('.ca-bag button', { hasText: /^Checkout/ }).click(); ok('paid once', await until(p, async () => (await paid(p)).length)); await wait(p, 1500); const [a, ...more] = await paid(p); ok('all three go to checkout with 20% off', a?.products.length >= 3 && a.couponCode === 'BUY3' && !more.length, JSON.stringify(a)); ok('the chain only from ₹4,000', a.products.length === 3 || /free_gift/.test(JSON.stringify(a)), JSON.stringify(a));
  },
  async amounts({ page: p, go }) {
    await partner(p); await go('/jewellery/woven-gold-hoops'); await wait(p, 1500); await p.locator('.ca-buy:visible', { hasText: /^Add to bag/ }).first().click(); await wait(p, 700);
    const plus = p.locator('.ca-bag button[aria-label^="One more" i], .ca-bag button[aria-label*="more" i]').first(), minus = p.locator('.ca-bag button[aria-label*="less" i], .ca-bag button[aria-label*="fewer" i]').first();
    await plus.click(); await wait(p, 60); await plus.click(); await wait(p, 60); await plus.click(); await wait(p, 60); await minus.click(); await wait(p, 100); await p.locator('.ca-bag button', { hasText: /^Checkout/ }).click(); ok('it is paid', await until(p, async () => (await paid(p)).length)); const [a] = await paid(p); ok('three of them, as tapped', a?.products.length === 1 && a.products[0].quantity === 3 && a.couponCode === 'BUY3', JSON.stringify(a));
  },
  async out({ page: p, go }) {
    await partner(p); await go('/jewellery'); await wait(p, 1500); const puts = p.locator('.ca-tiles .ca-put:visible', { hasText: /^Add to bag$/ }); await puts.first().click(); await wait(p, 80); await puts.first().click(); await wait(p, 200); await p.evaluate(() => window.scrollTo(0, 0)); await wait(p, 150); await p.locator('.ca-head__bag:visible').click(); await wait(p, 500);
    await p.locator('.ca-bag__bin').first().click(); await wait(p, 480); await p.locator('.ca-bag button', { hasText: /^Checkout/ }).click(); ok('it is paid', await until(p, async () => (await paid(p)).length)); const [a] = await paid(p); ok('what was taken out stays out', a?.products.length === 1 && !a.couponCode, JSON.stringify(a));
  },
  async now({ page: p, go }) {
    await partner(p); await go('/jewellery/heartbead-bracelet'); await wait(p, 1500); const b = p.locator('button:visible', { hasText: /^Buy now/ }).first(); await b.click(); await wait(p, 50); await b.click({ force: true, timeout: 1500 }).catch(() => {}); ok('it is paid', await until(p, async () => (await paid(p)).length)); await wait(p, 2500); const all = await paid(p); ok('Buy now tapped twice opens one checkout with one piece', all.length === 1 && all[0].products[0].quantity === 1, JSON.stringify(all));
  },
  async no(s) { const { page: p, go } = s;
    await p.route(/myshopify\.com\/api\/[^/]+\/graphql\.json$/, async (route) => { const q = String(JSON.parse(route.request().postData() || '{}').query || ''); if (!/cartCreate|cartLinesAdd/.test(q)) return route.fallback(); const key = /cartCreate/.test(q) ? 'cartCreate' : 'cartLinesAdd'; await new Promise((r) => setTimeout(r, 500)); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: { [key]: { cart: null, userErrors: [{ field: ['lines'], message: 'The product is already sold out.', code: 'MERCHANDISE_NOT_AVAILABLE' }] } } }) }); });
    await go('/jewellery/woven-gold-hoops'); await wait(p, 1500); await p.locator('.ca-buy:visible', { hasText: /^Add to bag/ }).first().click(); await wait(p, 2600); s.errors.length = 0; const said = await p.evaluate(() => document.body.innerText.match(/[^\n]*(sold out|try again|couldn)[^\n]*/i)?.[0]); ok('she is told that it did not go in', !!said, said); console.log('   said:', said, '| bag:', (await text(p, '.ca-bag')).slice(0, 160)); await p.screenshot({ path: `ship/pic/no-${w}.png` });
  },
};
(async () => { const names = process.argv[3] ? process.argv[3].split(',') : Object.keys(PARTS); const browser = await chromium.launch(); await Promise.all(names.map(async (n) => { const s = await start(w, h, { browser, calm: true, delay: 1200 }); try { await PARTS[n](s); } catch (e) { ok(`${n} went through`, false, String(e).slice(0, 400)); } ok(`${n}: no errors`, !s.errors.length, s.errors.slice(0, 3).join(' | ')); await s.close(); })); await browser.close(); sum(`fast ${w}x${h}`); })();
