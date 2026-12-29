// node ship/change.cjs <w>x<h> [part]   what the new pages do when Shopify says something else than when they were prepared. Answers are changed here, in the browser; nothing is written anywhere.
const { start, ok, sum } = require('./lib.cjs');
const { chromium } = require('playwright');
const [size, only] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const STORE = /myshopify\.com\/api\/[^/]+\/graphql\.json$/;
const PIC = 'S/trial/ship/pic/';
const each = (json, f) => { for (const e of json?.data?.products?.edges ?? []) f(e.node); };
const find = (json, handle) => (json?.data?.products?.edges ?? []).find((e) => e.node.handle === handle)?.node;
const copy = (node, handle, title, n) => { const c = JSON.parse(JSON.stringify(node)); c.id = `gid://shopify/Product/99${n}`; c.handle = handle; c.title = title; c.variants.edges.forEach((e, i) => { e.node.id = `gid://shopify/ProductVariant/99${n}${i}`; }); return c; };
const change = async (page, edit) => page.route(STORE, async (route) => {
  const q = String(JSON.parse(route.request().postData() || '{}').query || '');
  if (!/GetProducts|ProductByHandle/.test(q)) return route.fallback();
  const res = await route.fetch(); const json = await res.json(); edit(json); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(json) });
});
const text = (p, sel) => p.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, ' ') || '', sel);
const card = (p, name) => p.evaluate((n) => { const t = [...document.querySelectorAll('.ca-tiles .ca-tile')].find((e) => e.innerText.includes(n)); return t ? { text: t.innerText.replace(/\s+/g, ' '), at: [...document.querySelectorAll('.ca-tiles .ca-tile')].indexOf(t), pic: !![...t.querySelectorAll('img')].find((i) => i.getAttribute('src')) } : null; }, name);
const wait = (p, ms = 500) => p.waitForTimeout(ms);
const PARTS = {
  async fresh({ page: p, go }) {
    let ring, hoops;
    await change(p, (json) => {
      const edges = json?.data?.products?.edges; if (!edges || json.data.products.pageInfo?.hasNextPage) return;
      const a = find(json, 'linked-trio-ring'), b = find(json, 'textured-gold-hoops');
      if (a) { ring = copy(a, 'test-new-ring', 'Test New Ring', 1); edges.push({ node: ring }); }
      if (b) { hoops = copy(b, 'test-new-hoops', 'Test New Hoops', 2); edges.push({ node: hoops }); }
    });
    await go('/jewellery'); await wait(p, 3500);
    ok('made-up pieces are in the answer', !!ring && !!hoops);
    const a = await card(p, 'Test New Ring'), b = await card(p, 'Test New Hoops');
    ok('a new ring stands in the shop', a && a.pic && /₹/.test(a.text), JSON.stringify(a)); ok('new hoops stand there too', b && b.pic && /Add to bag/.test(b.text), JSON.stringify(b));
    await p.locator('.ca-tile', { hasText: 'Test New Hoops' }).first().scrollIntoViewIfNeeded(); await wait(p, 900); await p.screenshot({ path: `${PIC}ch-${w}-new.png` });
    await p.locator('.ca-tile', { hasText: 'Test New Hoops' }).first().locator('.ca-put').click(); await wait(p, 1200);
    ok('the new hoops go into the bag', /In your bag/.test((await card(p, 'Test New Hoops')).text));
    await p.locator('.ca-tile', { hasText: 'Test New Ring' }).first().locator('.ca-put').click(); await wait(p, 1800);
    ok('the button of the new ring opens its page', /\/jewellery\/test-new-ring/.test(p.url()), p.url()); await wait(p, 2500);
    ok('that is the page the shop had before', /Test New Ring/i.test(await text(p, 'h1')) && !(await p.locator('.ca main').count()), await text(p, 'h1')); ok('with the shop\'s former header', (await p.locator('header:visible').count()) > 0); await p.screenshot({ path: `${PIC}ch-${w}-former.png` });
    await p.goBack(); await wait(p, 1200); await p.evaluate(() => window.scrollTo(0, 0)); await wait(p, 600); await p.locator('.ca-head__bag:visible').click(); await wait(p, 900);
    ok('the bag knows the new hoops', /Test New Hoops/.test(await text(p, '.ca-bag')), (await text(p, '.ca-bag')).slice(0, 200)); await p.screenshot({ path: `${PIC}ch-${w}-bag.png` });
    await p.goBack(); await wait(p, 600); await p.getByRole('button', { name: /search|menu/i }).first().click(); await wait(p, 500); await p.locator('.ca-menu input').fill('test new'); await wait(p, 700); ok('search finds both', (await p.locator('.ca-menu li a:visible', { hasText: 'Test New' }).count()) === 2, await p.locator('.ca-menu li a:visible').count());
  },
  async moved({ page: p, go }) {
    await change(p, (json) => {
      const set = (n, price, was) => n?.variants.edges.forEach((e) => { e.node.price.amount = String(price); if (was) e.node.compareAtPrice = { amount: String(was), currencyCode: 'INR' }; });
      const a = find(json, 'woven-gold-hoops') || (json?.data?.product?.handle === 'woven-gold-hoops' && json.data.product); if (a) set(a, 1179, 1999);
      const b = find(json, 'two-tone-heart-snake-chain'); if (b) b.title = 'Hearts On A String';
      const c = find(json, 'prism-riviere-bracelet'); if (c) { c.availableForSale = false; c.variants.edges.forEach((e) => { e.node.availableForSale = false; }); }
      const d = find(json, 'solitaire-pearl-drops'); if (d) { d.availableForSale = true; d.variants.edges.forEach((e) => { e.node.availableForSale = true; }); }
      if (json?.data?.products?.edges) json.data.products.edges = json.data.products.edges.filter((e) => e.node.handle !== 'cushion-halo-ring');
      const m = find(json, 'mesh-band-ring'); if (m) { const v = JSON.parse(JSON.stringify(m.variants.edges[0])); v.node.id = 'gid://shopify/ProductVariant/99777'; v.node.selectedOptions.forEach((o) => { if (!/size/i.test(o.name)) o.value = 'Copper'; }); v.node.title = 'Copper'; v.node.availableForSale = true; m.variants.edges.push(v); m.options?.forEach((o) => { if (!/size/i.test(o.name)) (o.values ?? o.optionValues)?.push(typeof (o.values ?? o.optionValues)[0] === 'string' ? 'Copper' : { name: 'Copper' }); }); }
    });
    await go('/jewellery'); await wait(p, 3500);
    ok('new price and old price', /₹1,179 MRP ₹1,999/.test((await card(p, 'Woven Gold Hoops'))?.text || ''), JSON.stringify(await card(p, 'Woven Gold Hoops')));
    ok('new name', !!(await card(p, 'Hearts On A String'))); ok('taken out of the shop', !(await card(p, 'Cushion Halo Ring'))); const s = await card(p, 'Prism Rivière Bracelet'); ok('sold out, and last', /Sold out/.test(s?.text || '') && s.at > 60, JSON.stringify(s)); const d = await card(p, 'Solitaire Pearl Drops'); ok('back in the shop', /Add to bag/.test(d?.text || ''), JSON.stringify(d));
    ok('count follows', /221/.test(await text(p, '.ca-h')) , await text(p, '.ca-all'). then((t) => t.slice(0, 60)));
    await go('/jewellery/woven-gold-hoops'); await wait(p, 3000); const t = await text(p, '.ca main'); ok('its page has the new price', /₹1,179/.test(t) && /₹1,999/.test(t) && !/₹1,049/.test(t), t.slice(0, 260));
    await p.locator('.ca-buy:visible', { hasText: /^Add to bag/ }).first().click(); await wait(p, 1500); const b = await text(p, '.ca-bag'); ok('and so has the bag', /₹1,179/.test(b) && /₹1,120/.test(b), b.slice(0, 400));
    await go('/jewellery/prism-riviere-bracelet'); await wait(p, 3000); const o = await text(p, '.ca main'); ok('its page says sold out', /Sold out/i.test(o) && !(await p.locator('.ca-buy:visible', { hasText: /^Add to bag/ }).count()), o.slice(0, 300)); await p.screenshot({ path: `${PIC}ch-${w}-out.png` });
    await go('/jewellery/solitaire-pearl-drops'); await wait(p, 3000); ok('its page sells it again', (await p.locator('.ca-buy:visible', { hasText: /^Add to bag/ }).count()) > 0); await p.screenshot({ path: `${PIC}ch-${w}-back.png` });
    await go('/jewellery/mesh-band-ring'); await wait(p, 3500); ok('a new metal: the page that has its photographs', !(await p.locator('.ca main').count()) && /Mesh Band Ring/i.test(await text(p, 'h1')), await text(p, 'h1'));
    await go('/jewellery/cushion-halo-ring'); await wait(p, 4500); ok('a piece that is gone does not stay on sale', !(await p.locator('.ca-buy:visible', { hasText: /^Add to bag/ }).count()), `${p.url()} ${(await text(p, 'main')).slice(0, 160)}`); await p.screenshot({ path: `${PIC}ch-${w}-gone.png` });
  },
  async silent({ page: p, go, errors }) {
    await p.route(STORE, (route) => route.abort());
    await go('/jewellery'); await wait(p, 6000); const n = await p.evaluate(() => document.querySelectorAll('.ca-tiles .ca-tile').length); ok('the shop stands although Shopify does not answer', n > 100, n);
    await p.locator('.ca-tile', { hasText: 'Cushion Halo Ring' }).first().locator('.ca-put').click(); await wait(p, 5000); const after = (await card(p, 'Cushion Halo Ring')).text; const said = await p.evaluate(() => document.body.innerText.match(/[^\n]*(try again|could not|couldn|WhatsApp us|not reach)[^\n]*/i)?.[0]); console.log('   when it cannot be added:', after, '|', said); await p.screenshot({ path: `${PIC}ch-${w}-silent.png` });
    await go('/jewellery/woven-gold-hoops'); await wait(p, 3000); ok('and so does the page', /₹1,049/.test(await text(p, '.ca main'))); errors.length = 0;
  },
  async slow({ page: p, go, errors }) {
    let let_ = false; await p.route(/\/assets\/j\/d\/.*\.json/, async (route) => { while (!let_) await new Promise((r) => setTimeout(r, 100)); route.continue(); });
    await go('/jewellery'); await p.locator('.ca-tiles .ca-tile__open').nth(2).click(); await wait(p, 1600); ok('the page of a slow file: name, price and photo wait', /₹/.test(await text(p, '.ca-soon')) , await text(p, '.ca-soon')); await p.screenshot({ path: `${PIC}ch-${w}-soon.png` });
    let_ = true; await wait(p, 1500); ok('then all of it', (await p.locator('.ca-soon').count()) === 0 && (await p.locator('.ca-buy:visible').count()) > 0); await p.screenshot({ path: `${PIC}ch-${w}-then.png` });
    await p.route(/\/assets\/j\/d\/.*\.json/, (route) => route.fulfill({ status: 404, contentType: 'text/html', body: 'none' })); await go('/jewellery/soleil-petal-pendant'); await wait(p, 4000); ok('a file the shop does not have any more: the former page', /Soleil/i.test(await text(p, 'h1')) && !(await p.locator('.ca-soon').count()), await text(p, 'h1')); errors.length = 0; /* the missing file is one we made up */
  },
};
(async () => {
  const names = only ? only.split(',') : Object.keys(PARTS); const browser = await chromium.launch();
  await Promise.all(names.map(async (n) => { const s = await start(w, h, { browser, calm: true }); try { await PARTS[n](s); } catch (e) { ok(`${n} went through`, false, String(e).slice(0, 400)); } ok(`${n}: no errors`, !s.errors.length, [...new Set(s.errors)].slice(0, 4).join(' | ')); ok(`${n}: no checkout`, !s.asked.length); await s.close(); }));
  await browser.close(); sum(`${size} ${names.join(' ')}`);
})();
