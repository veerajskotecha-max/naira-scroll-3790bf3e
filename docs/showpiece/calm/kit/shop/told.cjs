// what Meta is told while somebody looks around in the new pages
const { start } = require('./lib.cjs');
(async () => { const { page: p, go, close, errors } = await start(390, 844, { calm: true }); const wait = (ms) => p.waitForTimeout(ms);
  const told = async (n) => { const t = await p.evaluate(() => { const q = window.fbq?.queue || []; const a = q.slice(window.__n || 0).map((x) => [x[1], x[2] ? JSON.stringify(x[2]).slice(0, 170) : '', x[3] ? JSON.stringify(x[3]).slice(0, 60) : ''].join(' ')); window.__n = q.length; return [location.pathname + location.search, ...a]; }); console.log(n, t); };
  await go('/jewellery'); await wait(2500); await told('list');
  await p.getByRole('button', { name: /^Filter & sort/ }).click(); await wait(500); await p.locator('.ca-sift button', { hasText: /^Gold$/ }).click(); await wait(300); await p.locator('.ca-sift footer .ca-buy').click(); await wait(700); await told('filter');
  await p.locator('.ca-kinds a:visible', { hasText: /^Rings$/ }).first().click(); await wait(900); await told('rings');
  await p.locator('.ca-tiles .ca-tile__open').nth(1).click(); await wait(1500); await told('piece');
  await p.goBack(); await wait(900); await told('back');
  await go('/jewellery/bougainvillea-vine-bracelet'); await wait(2500); await told('piece with colours'); await p.locator('.ca-first__foot [role="radio"]:visible').nth(1).click(); await wait(900); await told('colour'); await p.locator('.ca-keep').click(); await wait(500); await told('heart');
  await p.evaluate(() => { document.addEventListener('click', (e) => { const a = e.target.closest('a[href*="wa.me"]'); if (a) e.preventDefault(); }, true); }); const w = p.locator('a[href*="wa.me"]').first(); await w.evaluate((e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))); await wait(400); await told('WhatsApp');
  console.log(errors); await close(); })();
