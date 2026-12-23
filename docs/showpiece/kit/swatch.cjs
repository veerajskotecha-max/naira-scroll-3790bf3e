// Look c, the photograph marks: Shop All (colour row, cards) and a piece's page (chips, buy bar).
// Guarded by sp.cjs: nothing is written anywhere. Never taps Buy now or Checkout.
// Usage: node swatch.cjs <outFolder> [WxH] [pdpSlug,pdpSlug]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { guard } = require('./sp.cjs');
const base = 'http://127.0.0.1:8098';
const OUT = path.join(__dirname, process.argv[2] || 'sw1');
const [VW, VH] = (process.argv[3] || '390x844').split('x').map(Number);
const slugs = (process.argv[4] || 'baguette-huggies,mesh-band-ring,baguette-eternity-band').split(',');
fs.mkdirSync(OUT, { recursive: true });
const tag = `${VW}`;
const PART = process.env.PART || 'all'; // shop | pdp | all: the two halves can run side by side

const marks = () => [...document.querySelectorAll('.gm')].map((g) => {
  const r = g.getBoundingClientRect(); const img = g.querySelector('img');
  const host = g.closest('.sp-rail') ? 'rail' : g.closest('.sp-card') ? 'card' : g.closest('.sp-stack') ? 'stack' : g.closest('.rn-bar') ? 'bar' : g.closest('[role="radiogroup"]') ? 'chip' : g.closest('[role="dialog"]') ? 'bag' : 'other';
  return { host, kind: g.getAttribute('data-kind'), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, vis: r.width > 0 && r.top < innerHeight + 4000, img: !!img, done: img ? img.complete : null, ok: img ? img.naturalWidth > 0 : null, nat: img ? img.naturalWidth : null, src: img ? (img.currentSrc.includes('/look/stones/') ? 'general:' + img.currentSrc.split('/').pop() : img.currentSrc.includes('crop=region') ? 'own' : 'other') : null, on: g.hasAttribute('data-on') };
});
const tally = (ms) => { const t = {}; for (const m of ms) { const k = `${m.host}/${m.kind}/${m.w}x${m.h}/${m.img ? (m.ok ? m.src.split(':')[0] : (m.done ? 'BROKEN' : 'pending')) : 'plain'}`; t[k] = (t[k] || 0) + 1; } return t; };

(async () => {
  const b = await chromium.launch();
  const errors = []; const failed = [];
  const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await guard(page, errors, { cartDelay: 150 });
  page.on('requestfailed', (r) => { const u = r.url(); if (/stones|crop=region/.test(u)) failed.push(u.slice(0, 160)); });
  page.on('response', (r) => { const u = r.url(); if (/stones|crop=region/.test(u) && r.status() >= 400) failed.push(r.status() + ' ' + u.slice(0, 160)); });
  const out = { screen: `${VW}x${VH}` };

  if (PART !== 'pdp') {
  // ---- Shop All
  await page.goto(`${base}/jewellery?look=c`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: path.join(OUT, `shop-${tag}-top.png`) });
  const rail = page.locator('.sp-rail').first();
  if (await rail.count()) {
    await rail.screenshot({ path: path.join(OUT, `rail-${tag}.png`) });
    out.rail = await rail.evaluate((el) => ({ h: Math.round(el.getBoundingClientRect().height), n: el.querySelectorAll('button').length, labels: [...el.querySelectorAll('button')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()) }));
    await rail.evaluate((el) => { el.scrollLeft = el.scrollWidth; }); await page.waitForTimeout(500);
    await rail.screenshot({ path: path.join(OUT, `rail-${tag}-end.png`) });
    await rail.evaluate((el) => { el.scrollLeft = 0; }); await page.waitForTimeout(300);
  }
  // scroll so lazy cards and their marks load
  for (let y = 0; y <= 5200; y += 650) { await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(450); }
  await page.waitForTimeout(1200);
  out.shopMarks = tally(await page.evaluate(marks));
  // cards with colour marks: zoom on the first three
  const withMarks = page.locator('.sp-card:has(.sp-gem)');
  out.cardsWithMarks = await withMarks.count();
  for (let i = 0; i < Math.min(3, out.cardsWithMarks); i++) {
    const c = withMarks.nth(i);
    await c.scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
    await c.screenshot({ path: path.join(OUT, `card-${tag}-${i + 1}.png`) });
  }
  // a whole screen of the grid
  if (out.cardsWithMarks) { await withMarks.first().scrollIntoViewIfNeeded(); await page.waitForTimeout(500); }
  await page.screenshot({ path: path.join(OUT, `shop-${tag}-grid.png`) });
  // choose a colour in the row: the chosen outline, and the "colour in use" button
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
  const green = page.locator('.sp-rail button', { hasText: /^Green/ }).first();
  if (await green.count()) {
    await green.tap(); await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(OUT, `shop-${tag}-green.png`) });
    if (await rail.count()) await rail.screenshot({ path: path.join(OUT, `rail-${tag}-green.png`) });
    out.afterGreen = tally(await page.evaluate(marks));
  }

  }
  if (PART !== 'shop') {
  // ---- a piece's page
  out.pdp = {};
  for (const slug of slugs) {
    await page.goto(`${base}/jewellery/${slug}?look=c`, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(2400);
    const group = page.locator('[role="radiogroup"]:has(.sp-chipmark)').first();
    const f = { chips: await group.count() };
    if (f.chips) {
      await group.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
      await group.screenshot({ path: path.join(OUT, `chips-${tag}-${slug}.png`) });
      f.chipText = await group.evaluate((el) => [...el.querySelectorAll('button')].map((x) => { const q = x.getBoundingClientRect(); return `${x.innerText.replace(/\s+/g, ' ').trim()} ${Math.round(q.width)}x${Math.round(q.height)}${x.getAttribute('aria-checked') === 'true' ? ' *' : ''}`; }));
      // pick the second colour, capture again
      const second = group.locator('button[role="radio"]').nth(1);
      if (await second.count()) { await second.tap(); await page.waitForTimeout(1500); await group.screenshot({ path: path.join(OUT, `chips-${tag}-${slug}-2.png`) }); }
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, `pdp-${tag}-${slug}-1.png`) });
    await page.evaluate(() => window.scrollTo({ top: 620, behavior: 'instant' })); await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, `pdp-${tag}-${slug}-2.png`) });
    const offer = page.locator('[data-offer-ladder]').first();
    if (await offer.count()) { await offer.scrollIntoViewIfNeeded(); await page.waitForTimeout(900); await offer.screenshot({ path: path.join(OUT, `offer-${tag}-${slug}.png`) }); }
    await page.evaluate(() => window.scrollTo({ top: 1700, behavior: 'instant' })); await page.waitForTimeout(900);
    const bar = page.locator('.rn-bar').first();
    if (await bar.count() && await bar.isVisible().catch(() => false)) { await bar.screenshot({ path: path.join(OUT, `bar-${tag}-${slug}.png`) }); f.bar = await bar.evaluate((el) => el.innerText.replace(/\s*\n\s*/g, ' | ')); }
    f.marks = tally(await page.evaluate(marks));
    out.pdp[slug] = f;
  }
  }
  out.failed = [...new Set(failed)].slice(0, 12);
  out.errors = errors.slice(0, 6);
  fs.writeFileSync(path.join(OUT, `facts-${tag}-${PART}.json`), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
