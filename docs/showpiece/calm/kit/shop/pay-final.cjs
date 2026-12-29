// node ship/pay.cjs [w h]   the order handed to the checkout partner, and what is told to Meta: the shop as it is live today (port 4842) against the new look (4843).
// The partner's script is replaced by four lines of our own, so nothing is opened and nothing leaves this machine.
const { chromium } = require('playwright');
const { guard } = require('S/study/sp.cjs');
const [w = 390, h = 844] = process.argv.slice(2).map(Number);
const STUB = 'window.__paid = window.__paid || []; window.shiprocketCheckoutEvents = { buyDirect: function (p) { window.__paid.push(p); } };';
const wait = (p, ms) => p.waitForTimeout(ms);
const open = async (browser, port) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900, reducedMotion: 'reduce' });
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await c.newPage(); const errors = [], left = [];
  await guard(p, errors, { cartDelay: 200 });
  await p.route(/supabase\.co\/storage\/v1\/object\/sign/, (r) => r.continue());
  await p.route(/pickrr\.com/, (r) => (/shopify\.js/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', body: STUB }) : r.fulfill({ status: 200, contentType: 'text/css', body: '' })));
  await p.route(/payments\.nairaflore\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>made-up checkout</h1>' }));
  p.on('framenavigated', (f) => f === p.mainFrame() && !f.url().startsWith('http://127.0.0.1') && f.url() !== 'about:blank' && left.push(f.url()));
  const go = async (path) => { await p.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('h1', { state: 'attached' }); await p.waitForFunction(() => { const e = document.getElementById('root')?.firstElementChild; return e && Object.keys(e).some((k) => k.startsWith('__react')); }, null, { timeout: 15000 }); await wait(p, 3200); };
  return { c, p, go, errors, left };
};
const NEW = {
  pick: async (p, metal, size) => { if (metal) await p.locator(`.ca-marks [role=radio][aria-label="${metal}"]:visible`).first().click(); if (size) await p.locator(`.ca-sizes [role=radio][aria-label^="US ${size}"]:visible`).first().click(); await wait(p, 300); },
  add: async (p) => { await p.locator('.ca-buy:visible', { hasText: /^(Add to bag|Pre-order)/ }).first().click(); await wait(p, 1500); if (await p.locator('.ca-bag:visible').count()) { await p.goBack(); await wait(p, 700); } },
  now: async (p) => { await p.locator('button:visible', { hasText: /^Buy now/ }).first().click(); await wait(p, 2500); },
  check: async (p) => { if (!(await p.locator('.ca-bag:visible').count())) { await p.evaluate(() => window.scrollTo(0, 0)); await wait(p, 400); await p.locator('.ca-head__bag:visible').click(); await wait(p, 900); } await p.locator('.ca-bag button', { hasText: /^Checkout/ }).click(); await wait(p, 2500); },
};
const OLD = {
  pick: async (p, metal, size) => { if (metal) await p.getByRole('radio', { name: new RegExp(`^${metal}`) }).first().click(); if (size) await p.getByRole('radio', { name: new RegExp(`^${size}`) }).first().click(); await wait(p, 300); },
  add: async (p) => { await p.locator('main button:visible', { hasText: /^Add to bag/ }).first().click(); await wait(p, 1500); if (await p.locator('[role=dialog]:visible').count()) { await p.goBack(); await wait(p, 700); } },
  now: async (p) => { await p.locator('main button:visible', { hasText: /^Buy now/ }).first().click(); await wait(p, 2500); },
  check: async (p) => { if (!(await p.locator('[role=dialog]:visible').count())) { await p.evaluate(() => window.scrollTo(0, 0)); await wait(p, 400); await p.locator('button[aria-label^="Open cart"]:visible').first().click(); await wait(p, 900); } await p.locator('[role=dialog] button:visible', { hasText: /checkout/i }).first().click(); await wait(p, 2500); },
};
const CASES = [
  ['one piece', [['woven-gold-hoops']], 'check'],
  ['an adjustable ring', [['cushion-halo-ring']], 'check'],
  ['a metal and a size', [['chain-drop-dome-ring', 'Gold', '7']], 'check'],
  ['a metal from its link', [['linked-trio-ring?colour=silver', null, '6']], 'check'],
  ['two pieces', [['woven-gold-hoops'], ['heartbead-bracelet']], 'check'],
  ['three pieces and the chain', [['prism-riviere-bracelet'], ['two-tone-heart-snake-chain'], ['kiss-knot-bangle', 'Silver']], 'check'],
  ['pre-order', [['torsade-pearl-cuff']], 'check'],
  ['buy now', [['star-point-band', 'Silver', '8']], 'now'],
  ['buy now beside a bag', [['woven-gold-hoops'], ['heartbead-bracelet', null, null, 'now']], 'now'],
  ['a campaign on the address', [['woven-gold-hoops?utm_source=meta&utm_campaign=x1&fbclid=abc123']], 'check'],
];
const clean = (x) => JSON.parse(JSON.stringify(x), (k, v) => (['naira_visitor_id', 'fbc', 'fbp', 'eventID', 'event_id'].includes(k) ? (v ? '(there)' : v) : v));
const run = async (browser, port, how, [name, pieces, end]) => {
  const s = await open(browser, port);
  try {
    for (const [i, [path, metal, size]] of pieces.entries()) { await s.go(`/jewellery/${path}`); await how.pick(s.p, metal, size); if (end !== 'now' || i < pieces.length - 1) await how.add(s.p); }
    await how[end](s.p);
    const out = await s.p.evaluate(() => ({ paid: window.__paid || [], told: (window.fbq?.queue || []).map((a) => [...a]) }));
    return { paid: clean(out.paid), told: clean(out.told).filter((t) => t[0] !== 'init' && t[0] !== 'set'), errors: s.errors, left: s.left };
  } catch (e) { return { error: String(e).slice(0, 260), errors: s.errors }; } finally { await s.c.close(); }
};
(async () => {
  const browser = await chromium.launch(); let bad = 0; const list = CASES.filter((c) => !process.env.ONLY || c[0] === process.env.ONLY);
  const one = async (c) => {
    const [a, b] = [await run(browser, 4842, OLD, c), await run(browser, 4843, NEW, c)];
    const same = JSON.stringify(a.paid) === JSON.stringify(b.paid) && a.paid?.length === 1;
    const names = (r) => (r.told || []).filter((t) => /track/.test(t[0])).map((t) => t[1]).filter((n) => !/PageView|ViewContent/.test(n)).join(',');
    const last = (r, n) => JSON.stringify((r.told || []).filter((t) => t[1] === n).map((t) => t[2]));
    const tell = ['AddToCart', 'InitiateCheckout', 'ViewContent'].filter((n) => last(a, n) !== last(b, n));
    if (!same || a.error || b.error || b.errors.length || b.left?.length) bad += 1;
    console.log(`${same ? 'same order' : 'NOT THE SAME'} | ${c[0]}${tell.length ? ` | told differently: ${tell.join(', ')}` : ' | told alike'}${b.left?.length ? ` | LEFT TO ${b.left}` : ''}`);
    if (!same || process.env.SHOW) console.log('   old', a.error ?? JSON.stringify(a.paid), '\n   new', b.error ?? JSON.stringify(b.paid));
    for (const n of tell) console.log(`   ${n} old`, last(a, n).slice(0, 520), `\n   ${n} new`, last(b, n).slice(0, 520));
    if (names(a) !== names(b)) console.log('   events old', names(a), '| new', names(b));
    if (b.errors.length) console.log('   errors', b.errors.slice(0, 3));
  };
  const queue = [...list]; await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await one(queue.shift()); }));
  await browser.close(); console.log(`${list.length - bad} of ${list.length} right`);
})();
