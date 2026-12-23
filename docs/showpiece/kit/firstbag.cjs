// The first opening of the bag from the shop: when the finger lands, when the bag shows, what was fetched in between. Nothing is bought or sent.
const { chromium } = require('playwright'); const { guard } = require('./sp.cjs');
(async () => { const b = await chromium.launch(); const rows = [];
  const run = async (side, port, how) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const page = await ctx.newPage(); await guard(page, []);
    await page.addInitScript(() => { window.__t = {}; addEventListener('pointerdown', (e) => { if (e.target.closest('[aria-label="Open cart"], .sp-dock__open')) window.__t.down = performance.now(); }, true); new MutationObserver(() => { if (window.__t.down && !window.__t.bag) { const d = [...document.querySelectorAll('[role=dialog]')].find((x) => /checkout/i.test(x.textContent)); if (d) window.__t.bag = performance.now(); } }).observe(document, { subtree: true, childList: true, attributes: true }); });
    await page.goto(`http://127.0.0.1:${port}/jewellery`, { waitUntil: 'load' }); await page.waitForTimeout(2600);
    const card = page.locator('article, .jewel-shop-card').filter({ has: page.locator('a[href^="/jewellery/woven-gold-hoops"]') }).first(); await card.scrollIntoViewIfNeeded(); await card.locator('button').filter({ hasText: /add/i }).first().tap(); await page.waitForTimeout(1500);
    if (side === 'today') { await page.keyboard.press('Escape'); await page.waitForTimeout(700); }
    const got = []; page.on('requestfinished', (r) => got.push(new URL(r.url()).pathname.split('/').pop().slice(0, 34)));
    const t0 = Date.now(); await page.locator(how === 'icon' ? 'button[aria-label="Open cart"]' : '.sp-dock__open').locator('visible=true').first().tap(); const tapTook = Date.now() - t0; await page.waitForTimeout(1500);
    const t = await page.evaluate(() => window.__t); rows.push(`${side.padEnd(6)} by ${how.padEnd(5)} finger to bag ${t.bag ? Math.round(t.bag - t.down) : 'never'} ms | the script itself waited ${tapTook} ms before the tap was done | fetched: ${got.join(' ') || 'nothing'}`); await ctx.close(); };
  await run('new', 8102, 'icon'); await run('today', 8101, 'icon'); await run('new', 8102, 'dock'); await b.close(); console.log(rows.join('\n')); })();
