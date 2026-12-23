// What the shop reports to Meta and Clarity, step by step, in today's shop and in the new build. The two must say the same.
//   node events.cjs <now port> <new port>
// The reporters are stood in for by a list kept in the page: nothing is sent. Guarded by sp.cjs. Never taps Buy now or Checkout.
const { chromium } = require('playwright'); const { guard } = require('./sp.cjs');
const [nowPort = '8101', newPort = '8102'] = process.argv.slice(2);
const run = async (b, side, port) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const page = await ctx.newPage(); const errors = []; await guard(page, errors);
  const refused = []; page.on('requestfailed', (r) => { if (r.method() !== 'GET') refused.push(r.method() + ' ' + new URL(r.url()).hostname); });
  await page.addInitScript(() => { window.__said = []; const keep = (who) => function () { window.__said.push([who, ...[...arguments].map((a) => (a && typeof a === 'object' ? JSON.parse(JSON.stringify(a)) : a))]); }; for (const who of ['fbq', 'clarity']) Object.defineProperty(window, who, { get: () => who === 'fbq' ? f : c, set: () => {}, configurable: false }); const f = keep('fbq'); const c = keep('clarity'); });
  const steps = {}; let seen = 0;
  const mark = async (name) => { await page.waitForTimeout(900); const all = await page.evaluate(() => window.__said); steps[name] = all.slice(seen).map(([who, ...rest]) => { const r = JSON.parse(JSON.stringify(rest)); for (const x of r) if (x && typeof x === 'object') delete x.eventID; return who + ' ' + JSON.stringify(r); }).filter((l) => !/"init"|external_id|meta_vid/.test(l)); seen = all.length; };
  const T = (l) => l.first().tap({ timeout: 8000 });
  await page.goto(`http://127.0.0.1:${port}/jewellery`, { waitUntil: 'load' }); await page.waitForTimeout(3200); await mark('1 opens Shop All');
  const card = page.locator('article, .jewel-shop-card').filter({ has: page.locator('a[href^="/jewellery/woven-gold-hoops"]') }).first(); await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
  await T(card.locator('button[aria-label*="ish" i]')); await mark('2 saves Woven Gold Hoops');
  await T(card.locator('button').filter({ hasText: /add/i })); await page.waitForTimeout(900); await mark('3 adds Woven Gold Hoops from its card');
  const open = async () => (await page.locator('[role=dialog]:visible').filter({ hasText: /checkout/i }).count()) > 0;
  const opened = await open(); if (opened) { await page.keyboard.press('Escape'); await page.waitForTimeout(700); }
  await T(page.locator('a[href^="/jewellery/prism-riviere-bracelet"]:visible')); await page.waitForTimeout(1800); const at = new URL(page.url()).pathname; await mark('4 opens a piece');
  const add = page.locator('.rn-actions button').filter({ hasText: /add to bag/i }); await add.first().scrollIntoViewIfNeeded(); await T(add); await page.waitForTimeout(900); await mark('5 adds it from its page');
  if (!(await open())) { await T(page.locator('button[aria-label="Open cart"]')); await page.waitForTimeout(900); }
  await mark('6 opens the bag');
  const bag = page.locator('[role=dialog]:visible'); await T(bag.locator('button[aria-label*="ncrease" i], button[aria-label*="one more" i]')); await mark('7 one more of a line');
  await T(bag.locator('button[aria-label*="emove" i]')); await mark('8 takes a line out');
  const total = await bag.first().innerText().then((t) => (t.match(/₹[\d,]+/g) || []).slice(-3)); await ctx.close();
  return { side, at, opened, steps, total, refused: [...new Set(refused)], errors };
};
(async () => { const b = await chromium.launch(); const [a, z] = await Promise.all([run(b, 'now', nowPort), run(b, 'new', newPort)]); await b.close();
  let same = true; for (const k of Object.keys(a.steps)) { const x = JSON.stringify(a.steps[k]), y = JSON.stringify(z.steps[k]); const ok = x === y; same &&= ok; console.log(`${ok ? 'same     ' : 'DIFFERENT'} ${k}`); for (const l of a.steps[k]) console.log('     ' + (ok ? '' : 'now ') + l.slice(0, 260)); if (!ok) for (const l of z.steps[k]) console.log('     new ' + l.slice(0, 260)); }
  console.log(same ? 'ALL THE SAME' : 'NOT THE SAME', '| piece', a.at, z.at, '| bag opens at an add in the grid: now', a.opened, 'new', z.opened, '| last figures', a.total, z.total, '| refused', a.refused, z.refused, '| page errors', a.errors.length, z.errors.length); })();
