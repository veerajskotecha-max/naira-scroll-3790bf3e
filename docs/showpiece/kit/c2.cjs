// Look c on a phone, second pass: the pinned row, the dock, and the product page.
// Uses the guard in sp.cjs: nothing is written anywhere, the cart is made up here.
const { chromium } = require('playwright');
const path = require('path');
const { guard } = require('./sp.cjs');
const base = 'http://127.0.0.1:8098';
const OUT = path.join(__dirname, 'shots', 'sp');
const W = Number(process.argv[2] || 390);
const H = Number(process.argv[3] || 844);
const tag = W === 390 ? '' : `-${W}`;
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}${tag}.png`) });
(async () => {
  const errors = [];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36' });
  const page = await ctx.newPage();
  await guard(page, errors);
  await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2500);
  await shot(page, 'd-plp-top');

  // 1. The category row: going down it slips away, coming back up it returns.
  const row = () => page.evaluate(() => {
    const el = document.querySelector('.sp-sticky');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), away: el.hasAttribute('data-away'), y: Math.round(scrollY) };
  });
  for (const y of [300, 700, 1100, 1500]) { await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(260); }
  await page.waitForTimeout(700);
  console.log('row after going down', JSON.stringify(await row()));
  await shot(page, 'd-plp-down');
  for (const y of [1420, 1340, 1260]) { await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(260); }
  await page.waitForTimeout(700);
  console.log('row after coming up', JSON.stringify(await row()));
  await shot(page, 'd-plp-up');

  // 2. A multi-colour card: which colour leads, and is it buyable.
  const multi = await page.evaluate(() => [...document.querySelectorAll('.sp-card')].filter((c) => c.querySelectorAll('.sp-gem').length > 1).slice(0, 6).map((c) => ({
    name: (c.querySelector('h3, .sp-name') || {}).textContent,
    gems: [...c.querySelectorAll('.sp-gem')].map((g) => `${g.getAttribute('aria-label')}${g.getAttribute('aria-pressed') === 'true' ? ' *' : ''}`),
    sold: /sold out/i.test(c.textContent),
  })));
  console.log('multi', JSON.stringify(multi));

  // 3. Two adds from the grid: the dock at step one, then step two.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(500);
  const adds = page.locator('.sp-addbtn');
  console.log('add chips', await adds.count());
  await adds.nth(0).tap(); await page.waitForTimeout(2600);
  await shot(page, 'd-dock-1');
  console.log('dock 1', JSON.stringify(await page.evaluate(() => { const d = document.querySelector('[data-offer-dock]'); return d ? d.innerText.replace(/\n+/g, ' | ') : null; })));
  await adds.nth(1).tap(); await page.waitForTimeout(700);
  await shot(page, 'd-dock-2-mid');
  await page.waitForTimeout(1900);
  await shot(page, 'd-dock-2');
  console.log('dock 2', JSON.stringify(await page.evaluate(() => { const d = document.querySelector('[data-offer-dock]'); return d ? d.innerText.replace(/\n+/g, ' | ') : null; })));
  await adds.nth(2).tap(); await page.waitForTimeout(2600);
  await shot(page, 'd-dock-3');
  console.log('dock 3', JSON.stringify(await page.evaluate(() => { const d = document.querySelector('[data-offer-dock]'); return d ? d.innerText.replace(/\n+/g, ' | ') : null; })));

  // 4. Open a piece from the grid, from part-way down it (the photo grows into the page).
  await page.evaluate(() => window.scrollTo({ top: 760, behavior: 'instant' })); await page.waitForTimeout(900);
  const pickIdx = await page.evaluate(() => {
    const links = [...document.querySelectorAll('.sp-card a[aria-label^="View "]')];
    return links.findIndex((a) => { const r = a.getBoundingClientRect(); return r.top > 180 && r.bottom < innerHeight - 120; });
  });
  const link = page.locator('.sp-card a[aria-label^="View "]').nth(Math.max(0, pickIdx));
  const href = await link.getAttribute('href');
  console.log('opening', href, 'from y', await page.evaluate(() => Math.round(scrollY)));
  const t0 = Date.now();
  await link.tap();
  for (const [i, wait] of [[1, 90], [2, 110], [3, 120], [4, 140], [5, 200]]) { await page.waitForTimeout(wait); await shot(page, `d-morph-${i}`); }
  console.log('morph shots over ms', Date.now() - t0);
  await page.waitForTimeout(2200);
  await shot(page, 'd-pdp-top');
  const pdp = await page.evaluate(() => {
    const root = document.querySelector('.rn-page');
    const photo = document.querySelector('[data-sp-photo]');
    const info = document.querySelector('[data-sp-info]');
    const cs = root ? getComputedStyle(root) : null;
    return {
      path: location.pathname + location.search,
      tone: root && root.getAttribute('data-tone'),
      tn: cs && cs.getPropertyValue('--tn').trim(),
      photo: !!photo, photoBox: photo && (() => { const r = photo.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })(),
      info: !!info,
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      scrollY: Math.round(scrollY),
    };
  });
  console.log('pdp', JSON.stringify(pdp));
  for (const [i, y] of [[1, 520], [2, 1100], [3, 1800], [4, 2600]]) { await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(900); await shot(page, `d-pdp-${i}`); }
  // back to the grid: does it come back where it was
  await page.goBack(); await page.waitForTimeout(1800);
  await shot(page, 'd-back');
  console.log('back', JSON.stringify(await page.evaluate(() => ({ path: location.pathname + location.search, y: Math.round(scrollY), cards: document.querySelectorAll('.sp-card').length }))));
  console.log('errors', JSON.stringify(errors));
  await b.close();
})();
