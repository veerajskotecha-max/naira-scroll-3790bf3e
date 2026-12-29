// AT=4849 node buynow.cjs [w h]   Buy now beside a bag: the order handed to the checkout partner must be the one the bag itself would hand over with the same pieces.
// The partner's script is replaced by four lines of our own, so nothing is opened and nothing leaves this machine; the cart is made up.
const { chromium } = require('playwright');
const { guard } = require('S/study/sp.cjs');
const [w = 390, h = 664] = process.argv.slice(2).map(Number); const AT = process.env.AT || 4849;
const STUB = 'window.__paid = window.__paid || []; window.shiprocketCheckoutEvents = { buyDirect: function (p) { window.__paid.push(p); } };';
const wait = (p, ms) => p.waitForTimeout(ms);
const open = async (browser) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900, reducedMotion: 'reduce' });
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await c.newPage(); const errors = [], left = [];
  await guard(p, errors, { cartDelay: 200 });
  await p.route(/supabase\.co\/storage\/v1\/object\/sign/, (r) => r.continue());
  await p.route(/pickrr\.com/, (r) => (/shopify\.js/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', body: STUB }) : r.fulfill({ status: 200, contentType: 'text/css', body: '' })));
  await p.route(/payments\.nairaflore\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>made-up checkout</h1>' }));
  p.on('framenavigated', (f) => f === p.mainFrame() && !f.url().startsWith('http://127.0.0.1') && f.url() !== 'about:blank' && left.push(f.url()));
  const go = async (path) => { await p.goto(`http://127.0.0.1:${AT}/jewellery/${path}`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('h1', { state: 'attached' }); await p.waitForFunction(() => { const e = document.getElementById('root')?.firstElementChild; return e && Object.keys(e).some((k) => k.startsWith('__react')); }, null, { timeout: 15000 }); await wait(p, 3200); };
  return { c, p, go, errors, left };
};
const pick = async (p, metal, size) => { if (metal) await p.locator(`.ca-marks [role=radio][aria-label="${metal}"]:visible`).first().click(); if (size) await p.locator(`.ca-sizes [role=radio][aria-label^="US ${size}"]:visible`).first().click(); await wait(p, 300); };
const add = async (p) => { await p.locator('.ca-buy:visible', { hasText: /^Add to bag/ }).first().click(); await wait(p, 1800); if (await p.locator('.ca-bag:visible').count()) { await p.goBack(); await wait(p, 700); } };
const END = {
  now: async (p) => { await p.locator('button:visible', { hasText: /^Buy now/ }).first().click(); await wait(p, 4500); },
  check: async (p, has) => { if (!has) await add(p); if (!(await p.locator('.ca-bag:visible').count())) { await p.evaluate(() => window.scrollTo(0, 0)); await wait(p, 400); await p.locator('.ca-head__bag:visible').click(); await wait(p, 1000); }
    const total = await p.locator('.ca-bag .ca-sum__total').innerText().catch(() => ''); await p.locator('.ca-bag button', { hasText: /^Checkout/ }).click(); await wait(p, 3000); return total.replace(/\s+/g, ' '); },
};
/* what lies in the bag, then the piece she stands before; `has`: that one is in the bag already */
const CASES = [
  ['empty bag', [], ['woven-gold-hoops']],
  ['empty bag, a metal and a size', [], ['star-point-band', 'Silver', '8']],
  ['one in the bag', [['woven-gold-hoops']], ['heartbead-bracelet']],
  ['one in the bag, then a ring in a size', [['woven-gold-hoops']], ['chain-drop-dome-ring', 'Gold', '7']],
  ['two in the bag', [['woven-gold-hoops'], ['heartbead-bracelet']], ['cushion-halo-ring']],
  ['above 4,000 with the chain', [['prism-riviere-bracelet'], ['two-tone-heart-snake-chain'], ['kiss-knot-bangle', 'Silver']], ['woven-gold-hoops']],
  ['the same piece is in the bag', [['heartbead-bracelet'], ['woven-gold-hoops']], ['woven-gold-hoops'], true],
];
const clean = (x) => JSON.parse(JSON.stringify(x), (k, v) => (['naira_visitor_id', 'fbc', 'fbp', 'eventID', 'event_id'].includes(k) ? (v ? '(there)' : v) : v));
const run = async (browser, end, [, bag, [path, metal, size], has]) => {
  const s = await open(browser);
  try {
    for (const [b, m, z] of bag) { await s.go(b); await pick(s.p, m, z); await add(s.p); }
    if (!(end === 'check' && has)) { await s.go(path); await pick(s.p, metal, size); }
    const total = await END[end](s.p, has);
    const out = await s.p.evaluate(() => ({ paid: window.__paid || [], told: (window.fbq?.queue || []).map((a) => [...a]) }));
    return { total, paid: clean(out.paid), told: clean(out.told).filter((t) => /track/.test(t[0])).map((t) => t[1]).filter((n) => !/PageView|ViewContent/.test(n)), errors: s.errors, left: s.left };
  } catch (e) { return { error: String(e).slice(0, 260), errors: s.errors }; } finally { await s.c.close(); }
};
(async () => {
  const browser = await chromium.launch(); let bad = 0; const list = CASES.filter((c) => !process.env.ONLY || c[0] === process.env.ONLY);
  const one = async (c) => {
    const [a, b] = [await run(browser, 'check', c), await run(browser, 'now', c)];
    const short = (r) => r.error ?? JSON.stringify(r.paid.map((p) => ({ items: (p.products || p.items || p.cart || []).map?.((i) => [i.variantId ?? i.variant_id ?? i.id, i.quantity]), code: p.couponCode ?? p.coupon ?? p.discount })));
    const same = !a.error && !b.error && JSON.stringify(a.paid) === JSON.stringify(b.paid) && a.paid.length === 1;
    if (!same || a.errors.length || b.errors.length || b.left?.length || a.left?.length) bad += 1;
    console.log(`${same ? 'same order as the bag' : 'NOT THE SAME'} | ${c[0]} | bag says ${a.total} | told ${a.told} / ${b.told}${b.left?.length ? ` | LEFT TO ${b.left}` : ''}`);
    if (!same || process.env.SHOW) console.log('   bag', short(a), JSON.stringify(a.paid)?.slice(0, 700), '\n   now', short(b), JSON.stringify(b.paid)?.slice(0, 700));
    if (a.errors.length || b.errors.length) console.log('   errors', a.errors.slice(0, 3), b.errors.slice(0, 3));
  };
  const queue = [...list]; await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));
  await browser.close(); console.log(`${list.length - bad} of ${list.length} right`);
})();
