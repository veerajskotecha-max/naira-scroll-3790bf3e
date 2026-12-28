/* AT=4826 node q/look117.cjs <out> <w> <h> : search, looked at, offers, ring page, length scale, tabs */
const { chromium } = require('playwright'); const fs = require('fs'); const [out, w, h] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => {
  const phone = +w < 900; const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone, reducedMotion: 'reduce' }); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const go = async (x) => { await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/#${x}`); await p.waitForTimeout(900); }; const shot = async (n) => { await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 90 }); };
  await go('rings'); await shot('rings');
  await go('cushion-halo-ring'); await p.waitForSelector('.ca-parts button'); await shot('ring');
  const names = await p.evaluate(() => [...document.querySelectorAll('.ca-parts button')].map((e) => e.textContent.trim())); console.log(names.join(' | '));
  for (const n of ['Offers', 'Size', 'Reviews', 'Details']) { const ok = await p.evaluate((n) => { const e = [...document.querySelectorAll('.ca-parts button')].find((e) => e.textContent.trim() === n); if (e) e.click(); return !!e; }, n); if (ok) { await p.waitForTimeout(900); await shot(`ring-${n}`); const on = await p.evaluate(() => [...document.querySelectorAll('.ca-parts button')].filter((e) => e.getAttribute('aria-current') || e.dataset.on !== undefined || e.getAttribute('aria-selected') === 'true').map((e) => e.textContent.trim())); console.log(n, 'active:', on); } }
  /* in the same page: a second piece, then the search */
  await p.evaluate(() => { location.hash = '#prism-pear-drop-necklace'; }); await p.waitForTimeout(900); await p.evaluate(() => { location.hash = '#solitaire-drop-huggies'; }); await p.waitForTimeout(900);
  await p.evaluate(() => window.scrollTo(0, 0)); const open = await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find((e) => /search/i.test(e.getAttribute('aria-label') || '')); if (e) e.click(); return !!e; }); console.log('search', open); await shot('search-empty');
  const box = await p.$('input[type=search], .ca-menu input'); for (const q of ['heart', 'dewdr', 'xyzq']) { await box.fill(q); await p.waitForTimeout(400); await shot(`search-${q}`); }
  console.log('errors', errs.length, errs.slice(0, 2)); await b.close();
})();
