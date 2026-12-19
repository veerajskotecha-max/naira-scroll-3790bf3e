// Look c, third pass: category pages, a colour piece's page, the menu, a small
// phone and the "less motion" setting. Guarded by sp.cjs: nothing is written.
const { chromium } = require('playwright');
const path = require('path');
const { guard } = require('./sp.cjs');
const base = 'http://127.0.0.1:8098';
const OUT = path.join(__dirname, 'shots', 'sp');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
const facts = (page) => page.evaluate(() => ({
  path: location.pathname + location.search,
  cards: document.querySelectorAll('.sp-card').length,
  seen: document.querySelectorAll('.sp-card[data-seen]').length,
  gems: document.querySelectorAll('.sp-gem').length,
  sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  h1: (document.querySelector('h1') || {}).textContent,
  small: (() => { let n = 0; for (const el of document.querySelectorAll('main *, .sp-card *, [data-offer-dock] *')) { if (!el.childElementCount && el.textContent.trim() && el.getBoundingClientRect().width) { const f = parseFloat(getComputedStyle(el).fontSize); if (f < 11) n += 1; } } return n; })(),
}));
(async () => {
  const b = await chromium.launch();
  const run = async (name, opts, steps) => {
    const errors = [];
    const ctx = await b.newContext({ viewport: { width: opts.w || 390, height: opts.h || 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: UA, reducedMotion: opts.calm ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    await guard(page, errors);
    try { await steps(page); } catch (e) { errors.push('STEP ' + String(e).slice(0, 240)); }
    console.log(name, 'errors', JSON.stringify(errors));
    await ctx.close();
  };
  const shot = (page, n) => page.screenshot({ path: path.join(OUT, n + '.png') });

  await run('rings', {}, async (page) => {
    await page.goto(base + '/jewellery/collections/rings?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(2200);
    await shot(page, 'e-cat-rings');
    console.log('rings', JSON.stringify(await facts(page)));
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' })); await page.waitForTimeout(1200);
    await shot(page, 'e-cat-rings-2');
  });

  await run('rose', {}, async (page) => {
    await page.goto(base + '/jewellery/collections/rose-gold-jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(2200);
    await shot(page, 'e-cat-rose');
    const f = await facts(page);
    f.cardsList = await page.evaluate(() => [...document.querySelectorAll('.sp-card')].slice(0, 6).map((c) => ({ tone: c.getAttribute('data-tone'), on: (c.querySelector('.sp-gem[aria-pressed="true"]') || { getAttribute: () => null }).getAttribute('aria-label') })));
    console.log('rose', JSON.stringify(f));
  });

  await run('colour piece', {}, async (page) => {
    await page.goto(base + '/jewellery?look=c&tone=green', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(2200);
    await shot(page, 'e-green');
    // tap another colour on the first card that has gems, then open it
    const card = page.locator('.sp-card', { has: page.locator('.sp-gem') }).first();
    const gems = card.locator('.sp-gem');
    const n = await gems.count();
    console.log('gems on first card', n, await card.getAttribute('data-tone'));
    if (n > 1) { await gems.nth(0).tap(); await page.waitForTimeout(900); await shot(page, 'e-green-gem'); console.log('after gem tap', await card.getAttribute('data-tone'), await card.locator('a[aria-label^="View "]').first().getAttribute('href')); }
    await card.locator('a[aria-label^="View "]').first().tap();
    await page.waitForTimeout(2800);
    await shot(page, 'e-pdp-colour');
    console.log('pdp', JSON.stringify(await page.evaluate(() => { const r = document.querySelector('.rn-page'); return { path: location.pathname + location.search, tone: r && r.getAttribute('data-tone'), chips: [...document.querySelectorAll('.nc-chip')].slice(0, 8).map((c) => c.textContent.trim() + (c.getAttribute('aria-checked') === 'true' ? ' *' : '')), sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth }; })));
    const chip = page.locator('.nc-chip[aria-checked="false"]').first();
    if (await chip.count()) { await chip.scrollIntoViewIfNeeded(); await chip.tap(); await page.waitForTimeout(1200); await shot(page, 'e-pdp-colour-2'); console.log('after chip', JSON.stringify(await page.evaluate(() => { const r = document.querySelector('.rn-page'); return { tone: r && r.getAttribute('data-tone'), y: Math.round(scrollY) }; }))); }
  });

  await run('menu', {}, async (page) => {
    await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(1500);
    const open = page.locator('button[aria-label*="menu" i]').first();
    await open.tap(); await page.waitForTimeout(220); await shot(page, 'e-menu-mid'); await page.waitForTimeout(1100); await shot(page, 'e-menu');
  });

  await run('small 360x640', { w: 360, h: 640 }, async (page) => {
    await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(2200);
    await shot(page, 'e-360-plp');
    console.log('360 plp', JSON.stringify(await facts(page)));
    await page.locator('.sp-addbtn').first().tap(); await page.waitForTimeout(2500);
    await shot(page, 'e-360-dock');
    await page.goto(base + '/jewellery/baguette-eternity-band?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(2200);
    await shot(page, 'e-360-pdp');
    console.log('360 pdp', JSON.stringify(await page.evaluate(() => ({ sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, tone: (document.querySelector('.rn-page') || { getAttribute: () => null }).getAttribute('data-tone'), buyTop: (() => { const el = [...document.querySelectorAll('button')].find((x) => /add to bag/i.test(x.textContent)); return el ? Math.round(el.getBoundingClientRect().top) : null; })() }))));
  });

  await run('calm', { calm: true }, async (page) => {
    await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(1500);
    const f = await facts(page);
    f.hiddenCards = await page.evaluate(() => [...document.querySelectorAll('.sp-card')].filter((c) => getComputedStyle(c).opacity !== '1').length);
    f.running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    console.log('calm plp', JSON.stringify(f));
    await shot(page, 'e-calm-plp');
    await page.locator('.sp-addbtn').first().tap(); await page.waitForTimeout(600);
    console.log('calm fly nodes', await page.evaluate(() => document.querySelectorAll('.sp-fly, .sp-spark, .sp-ring').length));
    await page.waitForTimeout(1600);
    await page.locator('.sp-card a[aria-label^="View "]').first().tap(); await page.waitForTimeout(2200);
    console.log('calm pdp', JSON.stringify(await page.evaluate(() => ({ path: location.pathname, running: document.getAnimations().filter((a) => a.playState === 'running').length, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth }))));
    await shot(page, 'e-calm-pdp');
  });
  await b.close();
})();
