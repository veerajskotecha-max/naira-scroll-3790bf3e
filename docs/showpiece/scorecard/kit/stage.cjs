// The same screens of one built copy of the shop, for the rating.   node stage.cjs <label> <port> <group>
// Groups: home · shop · pdp · bag · wide. Guarded by sp.cjs: nothing is written anywhere, the bag is a made-up one. NEVER taps "Buy now" or "Checkout".
const { chromium } = require('playwright'); const { guard } = require('./sp.cjs'); const fs = require('fs'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [label, port, group] = process.argv.slice(2); const base = `http://127.0.0.1:${port}`; const dir = `stage/${label}`; fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch(); const wide = group === 'wide';
  const ctx = await b.newContext(wide ? { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); const errors = []; await guard(page, errors);
  await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const go = async (p, ms = 2600) => { await page.goto(base + p, { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('main', { timeout: 20000 }).catch(() => {}); await sleep(ms); };
  const settle = async () => { await page.evaluate(async () => { await Promise.all([...document.images].filter((i) => !i.complete && i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3500); }))); }); await sleep(350); };
  const shot = async (n) => { await settle(); await page.screenshot({ path: `${dir}/${n}.jpg`, type: 'jpeg', quality: 90 }); };
  const at = async (y) => { await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y); await sleep(700); };
  const tap = async (l) => { await l.waitFor({ state: 'visible', timeout: 5000 }); const r = await l.boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
  const names = async (n) => { const t = await page.evaluate(() => { let s = ''; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let x; (x = w.nextNode()); ) { const r = x.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && r.width > 2 && r.right > 0 && r.left < innerWidth) s += ' ' + x.nodeValue; } return s.replace(/\s+/g, ' '); }); if (new RegExp((process.env.NAMES ? process.env.NAMES + '|' : '') + 'verified buyer|reviewed by', 'i').test(t)) console.log(label, n, 'SHOWS A REVIEW, do not send'); };
  if (group === 'home') { await go('/'); await shot('home-1'); await at(844); await shot('home-2'); await names('home-2'); await go('/jewellery/collections/rings'); await shot('cat-1'); await go('/jewellery'); await tap(page.locator('button[aria-label="Open menu"]').first()); await sleep(1100); await shot('menu-1'); }
  if (group === 'shop') {
    await go('/jewellery'); await shot('shop-1'); await at(700); await shot('shop-2'); await at(0);
    await tap(page.locator('main button', { hasText: /^\s*Earrings\s*$/i }).first()).catch((e) => console.log(label, 'earrings', String(e).slice(0, 90))); await sleep(1200); await shot('shop-3');
    await go('/jewellery');
    const add = page.locator('main button').filter({ hasText: /^\s*\+?\s*add\b/i }); let done = false;
    for (let i = 1; i < Math.min(await add.count(), 10) && !done; i++) { const r0 = await add.nth(i).boundingBox(); if (!r0 || r0.height < 20) continue; await page.evaluate((y) => window.scrollTo({ top: scrollY + y - 600, behavior: 'instant' }), r0.y); await sleep(1100); const r = await add.nth(i).boundingBox(); if (!r || r.y < 200 || r.y > 760) continue; console.log(label, 'taps', JSON.stringify((await add.nth(i).innerText()).trim()), Math.round(r.width), 'x', Math.round(r.height)); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); done = true; }
    if (!done) console.log(label, 'no add button found on a card'); await sleep(850); await page.screenshot({ path: `${dir}/add-1.jpg`, type: 'jpeg', quality: 90 }); await sleep(1900); await shot('add-2');
  }
  if (group === 'pdp') {
    await go('/jewellery/baguette-huggies?colour=emerald'); await shot('pdp-1'); await at(470); await shot('pdp-2'); await at(1150); await shot('pdp-3'); await names('pdp-3');
    await go('/jewellery/cushion-halo-ring'); await page.evaluate(() => { const a = document.querySelector('#product-actions'); window.scrollTo({ top: a.getBoundingClientRect().top + scrollY - 520, behavior: 'instant' }); }); await sleep(800); await shot('ring-1');
  }
  if (group === 'bag') { await go('/jewellery/woven-gold-hoops'); await page.evaluate(() => { const a = document.querySelector('#product-actions'); window.scrollTo({ top: a.getBoundingClientRect().top + scrollY - 520, behavior: 'instant' }); }); await sleep(600); await tap(page.locator('#product-actions button', { hasText: /add to (bag|cart)/i }).first()); await sleep(3000); if (!(await page.locator('[role="dialog"]').count())) { await tap(page.locator('button[aria-label="Open cart"]').first()); await sleep(1300); } await shot('bag-1'); }
  if (wide) { await go('/jewellery'); await shot('wide-shop'); await go('/jewellery/baguette-huggies?colour=emerald'); await shot('wide-pdp'); }
  if (errors.length) console.log(label, group, 'ERRORS', [...new Set(errors)].slice(0, 4)); await b.close(); console.log(label, group, 'done');
})().catch((e) => { console.log(label, group, 'FAILED', String(e).slice(0, 300)); process.exit(1); });
