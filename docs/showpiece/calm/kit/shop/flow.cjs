// node ship/flow.cjs <w>x<h> [part]   the ways through the new shop, as a thumb would take them. Made-up cart; Checkout and Buy now are never tapped.
const { start, ok, sum, PORT } = require('./lib.cjs');
const [size, only] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const phone = w < 900;
const H1 = (p) => p.evaluate(() => (document.querySelector('h1')?.innerText || '').replace(/\n.*/s, '').trim());
const at = (p) => p.evaluate(() => location.pathname + location.search);
const Y = (p) => p.evaluate(() => Math.round(scrollY));
const wait = (p, ms = 500) => p.waitForTimeout(ms);
const inSight = (p, sel) => p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().width); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }, sel);
const PARTS = {
  // from the whole shop to kinds, and back
  async kinds({ page: p, go }) {
    await go('/jewellery');
    ok('opens on Shop all', (await H1(p)) === 'SHOP ALL', await H1(p));
    await p.evaluate(() => window.scrollTo(0, 2600)); await wait(p, 400);
    const pick = async (k) => { const l = p.locator(phone ? '.ca-kinds a:visible' : '.ca-head__ways a:visible', { hasText: new RegExp(`^${k}$`) }).first(); await l.click(); await wait(p, 600); };
    if (phone) { await p.evaluate(() => window.scrollBy(0, -200)); await wait(p, 400); }
    const y0 = await Y(p);
    await pick('Rings');
    ok('Rings: address', (await at(p)) === '/jewellery/collections/rings', await at(p)); ok('Rings: name', (await H1(p)) === 'RINGS', await H1(p)); ok('Rings: from the top', (await Y(p)) < 5, await Y(p));
    ok('Rings: title', /Rings/.test(await p.title()), await p.title());
    ok('Rings: only rings', await p.evaluate(() => [...document.querySelectorAll('.ca-tiles .ca-tile__open')].length >= 36), await p.evaluate(() => document.querySelectorAll('.ca-tiles .ca-tile__open').length));
    await p.evaluate(() => window.scrollTo(0, 900)); await wait(p, 300); if (phone) { await p.evaluate(() => window.scrollBy(0, -120)); await wait(p, 300); }
    await pick('Earrings');
    ok('Earrings: address', (await at(p)) === '/jewellery/collections/earrings', await at(p)); ok('Earrings: from the top', (await Y(p)) < 5, await Y(p));
    await p.goBack(); await wait(p, 900);
    ok('Back from a kind is the whole shop', (await at(p)) === '/jewellery' && (await H1(p)) === 'SHOP ALL', await at(p));
    ok('Back: the same spot', Math.abs((await Y(p)) - y0) < 60, `${await Y(p)} instead of ${y0}`);
    await pick('Bracelets'); await pick(phone ? 'All' : 'Shop all');
    ok('Shop all again', (await at(p)) === '/jewellery', await at(p));
    await p.reload(); await p.waitForSelector('h1'); ok('Reload keeps the page', (await H1(p)) === 'SHOP ALL', await H1(p));
    // the old links of the shop
    for (const [path, name] of [['/jewellery?category=Rings', 'RINGS'], ['/collections/necklaces', 'NECKLACES'], ['/jewellery/collections/pearl-jewellery', 'PEARL AND ZIRCONE JEWELLERY'], ['/jewellery/collections/no-such-thing', 'SHOP ALL'], ['/shop', 'SHOP ALL'], ['/collections/all', 'SHOP ALL']]) { await go(path); await wait(p, 300); ok(`old link ${path}`, (await H1(p)) === name, `${await H1(p)} at ${await at(p)}`); }
  },
  // filter, order, and the address
  async filter({ page: p, go }) {
    await go('/jewellery/collections/earrings?utm_source=test');
    await p.getByRole('button', { name: /^Filter & sort/ }).click(); await wait(p);
    await p.locator('.ca-sift button', { hasText: /^Gold$/ }).click(); await p.locator('.ca-sift button', { hasText: /^Price, low to high$/ }).click(); await wait(p, 300);
    await p.locator('.ca-sift footer .ca-buy').click(); await wait(p, 700);
    ok('filter stands in the address', /tone=gold/.test(await at(p)) && /sort=price-asc/.test(await at(p)) && /utm_source=test/.test(await at(p)), await at(p));
    const prices = () => p.evaluate(() => [...document.querySelectorAll('.ca-tiles .ca-tile__open .ca-price, .ca-tiles .ca-price')].map((e) => Number((e.innerText.match(/₹([\d,]+)/) || [])[1]?.replace(/,/g, ''))).filter(Boolean));
    const a = await prices(); ok('cheapest first', a.length > 8 && a.slice(0, 12).every((x, i) => !i || x >= a[i - 1]), a.slice(0, 12).join(' '));
    const n = await p.evaluate(() => document.querySelectorAll('.ca-tiles .ca-tile__open').length);
    await p.reload(); await p.waitForSelector('h1'); await wait(p, 900);
    ok('reload keeps the filter', (await p.evaluate(() => document.querySelectorAll('.ca-tiles .ca-tile__open').length)) === n && /tone=gold/.test(await at(p)), await at(p));
    for (const [path, test] of [['/jewellery?sort=newest', 'Newest'], ['/jewellery?sort=best', ''], ['/jewellery?under=1499.99', '₹'], ['/jewellery?tag=Everyday', 'Everyday'], ['/jewellery?tag=Hearts&tone=gold', 'Hearts']]) {
      await go(path); await wait(p, 300); const t = await p.evaluate(() => document.querySelector('.ca-all')?.innerText.slice(0, 900) || ''); const k = await p.evaluate(() => document.querySelectorAll('.ca-tiles .ca-tile__open').length); ok(`link ${path}`, k > 2 && t.includes(test), `${k} pieces | ${t.replace(/\n+/g, ' ').slice(0, 160)}`);
    }
    await go('/jewellery?under=1499.99'); const u = await prices(); ok('all under ₹1,500', u.every((x) => x < 1500), Math.max(...u));
    await go('/jewellery?tag=nonsense&tone=nonsense&sort=nonsense&under=abc'); ok('nonsense in the address does no harm', (await p.evaluate(() => document.querySelectorAll('.ca-tiles .ca-tile__open').length)) > 100);
  },
  // to a piece and back to the same spot
  async piece({ page: p, go }) {
    await go('/jewellery');
    await p.evaluate(() => window.scrollTo(0, 5200)); await wait(p, 700);
    await p.evaluate(() => { const e = [...document.querySelectorAll('.ca-tiles .ca-tile__open')].find((x) => x.getBoundingClientRect().top > 90); window.scrollBy({ top: e.getBoundingClientRect().top - 120, behavior: 'instant' }); }); await wait(p, 500);
    const card = await p.evaluate(() => { const e = [...document.querySelectorAll('.ca-tiles .ca-tile__open')].find((x) => { const r = x.getBoundingClientRect(); return r.top > 90 && r.bottom < innerHeight - 80; }) || [...document.querySelectorAll('.ca-tiles .ca-tile__open')].find((x) => x.getBoundingClientRect().top > 90); return [e.getAttribute('href'), Math.round(e.getBoundingClientRect().top), e.getAttribute('aria-label')]; });
    const y0 = await Y(p);
    await p.locator(`.ca-tiles .ca-tile__open[href="${card[0]}"]`).first().click(); await wait(p, 1300);
    ok('tile opens its page', (await at(p)).split('?')[0] === card[0].split('?')[0], `${card[0]} / ${await at(p)}`); ok('page opens at its top', (await Y(p)) === 0, await Y(p));
    ok('one page, its photo there', await p.evaluate(() => [...document.querySelectorAll('.ca main img')].some((i) => i.naturalWidth > 300)));
    ok('says where she came from', /Shop all/i.test(await p.evaluate(() => document.querySelector('.ca-trail, .ca-back')?.innerText || '')), await p.evaluate(() => document.querySelector('.ca-trail')?.innerText));
    await p.goBack(); await wait(p, 900);
    const back = await p.evaluate((href) => { const e = [...document.querySelectorAll('.ca-tiles .ca-tile__open')].find((x) => x.getAttribute('href').split('?')[0] === href.split('?')[0]); return e && Math.round(e.getBoundingClientRect().top); }, card[0]);
    ok('Back: the same tile where it was', Math.abs(back - card[1]) < 6, `${back} instead of ${card[1]} (page ${await Y(p)}, was ${y0})`);
    await p.locator(`.ca-tiles .ca-tile__open[href^="${card[0].split('?')[0]}"]`).first().click(); await wait(p, 1200);
    await p.locator('.ca-trail button, .ca-back').first().click(); await wait(p, 900);
    ok('its own way back goes there too', (await at(p)) === '/jewellery' && Math.abs((await Y(p)) - y0) < 60, `${await at(p)} ${await Y(p)}`);
    // straight to a page: the way back is its kind
    await go('/jewellery/cushion-halo-ring'); ok('trail names its kind', /Rings/.test(await p.evaluate(() => document.querySelector('.ca-trail')?.innerText || '')));
    await p.locator('.ca-trail button').first().click(); await wait(p, 900); ok('and leads there', (await at(p)) === '/jewellery/collections/rings', await at(p));
    // more pieces at the foot of a page: opens at the top
    await go('/jewellery/cushion-halo-ring'); await p.evaluate(() => document.querySelector('.ca-more').scrollIntoView()); await wait(p, 600);
    const next = await p.locator('.ca-more .ca-tile__open').first().getAttribute('href'); await p.locator('.ca-more .ca-tile__open').first().click(); await wait(p, 1300);
    ok('from the foot of a page to another one, at its top', (await at(p)) === next && (await Y(p)) === 0, `${await at(p)} ${await Y(p)}`);
    await p.goBack(); await wait(p, 900); ok('Back is the page before, at its top', (await at(p)) === '/jewellery/cushion-halo-ring' && (await Y(p)) === 0, `${await at(p)} ${await Y(p)}`);
  },
  // search, and back to what she had typed
  async search({ page: p, go }) {
    await go('/jewellery');
    await p.getByRole('button', { name: /search/i }).first().click(); await wait(p, 400); await p.keyboard.type('heart', { delay: 30 }); await wait(p, 500);
    const row = p.locator('.ca-menu a[href^="/jewellery/"]:visible').nth(1); const href = await row.getAttribute('href');
    await row.click(); await wait(p, 1300);
    ok('a found piece opens', (await at(p)) === href, `${href} / ${await at(p)}`); ok('and says how it was found', /Results for “heart”/.test(await p.evaluate(() => document.querySelector('.ca-trail')?.innerText || '')), await p.evaluate(() => document.querySelector('.ca-trail')?.innerText));
    ok('the menu is closed', !(await p.locator('.ca-menu:visible').count()));
    await p.locator('.ca-trail button').first().click(); await wait(p, 1100);
    ok('back to the search as she left it', (await p.locator('.ca-menu input').inputValue().catch(() => '')) === 'heart', await at(p));
    await p.goBack(); await wait(p, 1100); ok('Back closes it, on the list', !(await p.locator('.ca-menu:visible').count()) && (await at(p)) === '/jewellery', await at(p));
    if (phone) {
      await p.getByRole('button', { name: 'Menu', exact: true }).click(); await wait(p, 500); await p.locator('.ca-menu li a', { hasText: /^Studs$/ }).first().click(); await wait(p, 900);
      ok('menu: a word under a kind', /collections\/earrings\?tag=Studs/.test(await at(p)) && (await H1(p)) === 'STUDS', `${await at(p)} ${await H1(p)}`);
      await p.goBack(); await wait(p, 700); ok('and Back to the whole shop', (await at(p)) === '/jewellery', await at(p));
      await p.getByRole('button', { name: 'Menu', exact: true }).click(); await wait(p, 500); await p.locator('.ca-menu a', { hasText: /Custom outfits/i }).click(); await wait(p, 1800);
      ok('menu: Custom outfits', (await at(p)) === '/customize', await at(p)); ok('the shop\'s own header there', await p.locator('header:visible').count() > 0); ok('white, as every page', !!(await p.evaluate(() => document.documentElement.classList.contains('nf-calm'))));
      await p.goBack(); await wait(p, 1000); ok('Back to the shop', (await at(p)) === '/jewellery' && (await H1(p)) === 'SHOP ALL', await at(p));
      await p.getByRole('button', { name: 'Menu', exact: true }).click(); await wait(p, 500); await p.goBack(); await wait(p, 500); ok('Back closes the menu', !(await p.locator('.ca-menu:visible').count()) && (await at(p)) === '/jewellery');
    } else {
      await p.locator('.ca-head a', { hasText: /Custom outfits/i }).click(); await wait(p, 1800); ok('header: Custom outfits', (await at(p)) === '/customize', await at(p)); await p.goBack(); await wait(p, 900);
    }
  },
  // the bag: in, more, less, out, back; and its ways
  async bag({ page: p, go }) {
    const openBag = async () => { if (await p.locator('.ca-bag:visible').count()) return; await p.evaluate(() => window.scrollTo(0, 0)); await wait(p, 500); await p.locator('.ca-head__bag:visible, .ca-head button[aria-label*="bag" i]:visible').first().click(); await wait(p, 700); };
    const text = () => p.evaluate(() => document.querySelector('.ca-bag')?.innerText.replace(/\s+/g, ' ') || '');
    await go('/jewellery/woven-gold-hoops');
    await p.locator('.ca-buy:visible', { hasText: /^Add to bag/ }).first().click(); await wait(p, 1200);
    ok('its button says so', /View (your )?bag|In your bag/i.test(await p.evaluate(() => [...document.querySelectorAll('.ca-buy')].map((e) => e.innerText).join(' '))), await p.evaluate(() => [...document.querySelectorAll('.ca-buy')].map((e) => e.innerText).join(' ')));
    await openBag(); let t = await text(); ok('one piece in the bag', /Woven Gold Hoops/.test(t) && /₹1,049/.test(t), t.slice(0, 200));
    ok('5% less online', /₹997/.test(t), t.slice(-160));
    await p.locator('.ca-bag button[aria-label*="more" i], .ca-bag button[aria-label^="One more" i]').first().click(); await wait(p, 900); t = await text(); ok('two of them: 10% off', /₹1,888/.test(t), t.slice(-200));
    await p.locator('.ca-bag button[aria-label*="less" i], .ca-bag button[aria-label*="fewer" i]').first().click(); await wait(p, 900); t = await text(); ok('one again', /₹1,049/.test(t) && !/₹1,888/.test(t), t.slice(-160));
    await p.locator('.ca-bag__bin').first().click(); await wait(p, 900); t = await text(); ok('taken out, and it can be put back', /removed/.test(t) && /Undo/.test(t), t.slice(0, 260));
    await p.locator('.ca-bag button', { hasText: /^Undo$/ }).click(); await wait(p, 900); t = await text(); ok('back in', /Woven Gold Hoops/.test(t) && /Checkout/.test(t));
    const add = p.locator('.ca-bag button', { hasText: /^Add$/ }).first(); await add.click(); await wait(p, 1100); t = await text(); ok('a suggestion goes in with one tap', /10% off/.test(t), t.slice(0, 300));
    await p.goBack(); await wait(p, 700); ok('Back closes the bag', !(await p.locator('.ca-bag:visible').count()) && (await at(p)) === '/jewellery/woven-gold-hoops', await at(p));
    await p.reload(); await p.waitForSelector('h1'); await wait(p, 900); ok('a reload keeps the bag', /2/.test(await p.evaluate(() => document.querySelector('.ca-head [aria-label*="bag" i]')?.getAttribute('aria-label') || '')), await p.evaluate(() => document.querySelector('.ca-head [aria-label*="bag" i]')?.getAttribute('aria-label')));
    await openBag(); await p.locator('.ca-bag a[href="/jewellery/woven-gold-hoops"], .ca-bag li a').first().click(); await wait(p, 900); ok('a line leads to its page', !(await p.locator('.ca-bag:visible').count()), await at(p));
  },
  // a piece with metals and sizes; colours that are pieces of their own; the heart
  async choice({ page: p, go }) {
    await go('/jewellery'); await p.locator('.ca-tiles .ca-tile__open[href^="/jewellery/granule-dome-ring"]').first().scrollIntoViewIfNeeded().catch(() => {});
    await go('/jewellery/linked-trio-ring?colour=silver');
    ok('opens in the metal of its link', /Silver/.test(await p.evaluate(() => document.querySelector('.ca-first__foot, .ca-buying__side')?.innerText || '')), await p.evaluate(() => document.querySelector('.ca-first__foot, .ca-buying__side')?.innerText.slice(0, 200)));
    await go('/jewellery/bougainvillea-vine-bracelet'); const opts = p.locator('.ca-first__foot [role="radio"]:visible, .ca-buying__side [role="radio"]:visible'); const n = await opts.count(); ok('three colours', n === 3, n);
    if (n > 1) { await opts.nth(1).click(); await wait(p, 900); ok('the colour goes into the address', /colour=/.test(await at(p)), await at(p)); const c = await at(p); await p.reload(); await p.waitForSelector('h1'); await wait(p, 700); ok('and a reload keeps it', (await at(p)) === c && (await opts.nth(1).getAttribute('aria-checked')) === 'true', await at(p)); }
    await go('/jewellery/collections/bracelets'); await p.locator('.ca-tiles .ca-tile__open[href*="baguette-bracelet"]').first().click(); await wait(p, 1300); const from = await at(p);
    const fam = p.locator('.ca-first__foot [role="radio"]:visible, .ca-buying__side [role="radio"]:visible, .ca-change a:visible, .ca-change button:visible'); const m = await fam.count(); ok('colours that are pieces of their own', m >= 5, `${m} at ${from}`);
    if (m > 2) { await fam.nth(2).click(); await wait(p, 1100); ok('another colour is another address, the page stays', (await at(p)) !== from && /baguette-bracelet/.test(await at(p)), await at(p)); await p.goBack(); await wait(p, 900); ok('Back is the list, not the colour before', (await at(p)) === '/jewellery/collections/bracelets', await at(p)); }
    await go('/jewellery/heartbead-bracelet'); await p.locator('.ca-keep').click(); await wait(p, 400); ok('the heart is kept', (await p.locator('.ca-keep').getAttribute('aria-pressed')) === 'true'); await p.reload(); await p.waitForSelector('h1'); await wait(p, 700); ok('also after a reload', (await p.locator('.ca-keep').getAttribute('aria-pressed')) === 'true');
    const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('naira-wishlist') || '[]')); ok('with its price, photo and variant', kept[0]?.id === 'heartbead-bracelet' && /^₹/.test(kept[0].price) && /^https/.test(kept[0].image) && /ProductVariant/.test(kept[0].variantId), JSON.stringify(kept[0]).slice(0, 200));
    if (phone) { await p.getByRole('button', { name: 'Menu', exact: true }).click(); await wait(p, 500); await p.locator('.ca-menu button', { hasText: /^Wishlist/ }).click(); await wait(p, 900); ok('the menu opens the wishlist', /Heartbead/.test(await p.evaluate(() => document.body.innerText)) && (await p.getByText('Heartbead Bracelet').count()) > 0); await p.screenshot({ path: 'S/trial/ship/pic/wish.png' }); }
  },
  // addresses from adverts and feeds
  async adverts({ page: p, go }) {
    for (const [path, to] of [['/product/cushion-halo-ring', '/jewellery/cushion-halo-ring'], ['/products/cushion-halo-ring?utm_source=x', '/jewellery/cushion-halo-ring?utm_source=x'], ['/jewelry/cushion-halo-ring', '/jewelry/cushion-halo-ring']]) { await go(path); await wait(p, 900); ok(path, (await at(p)) === to && (await H1(p)) === 'CUSHION HALO RING', `${await at(p)} ${await H1(p)}`); }
    await go('/jewellery/no-such-piece'); await wait(p, 3500); ok('a piece that is not there leads to the shop', (await at(p)) === '/jewellery', await at(p));
    await go('/preview/jewellery/cushion-halo-ring'); await wait(p, 900); ok('the preview address still works', /Cushion Halo Ring/i.test(await H1(p)), await H1(p));
  },
};
(async () => {
  const names = only ? only.split(',') : Object.keys(PARTS);
  const { chromium } = require('playwright'); const browser = await chromium.launch();
  await Promise.all(names.map(async (n) => {
    const s = await start(w, h, { browser, calm: true });
    try { await PARTS[n](s); } catch (e) { ok(`${n} went through`, false, String(e).slice(0, 300)); }
    ok(`${n}: no errors`, !s.errors.length, [...new Set(s.errors)].slice(0, 4).join(' | ')); ok(`${n}: no checkout opened`, !s.asked.length, s.asked[0]);
    await s.close();
  }));
  await browser.close(); sum(`${size} ${names.join(' ')}`);
})();
