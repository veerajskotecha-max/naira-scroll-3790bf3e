/* AT=4824 node r25/see18.cjs <w> <h> : the places changed for version 16's navigation */
const { chromium } = require('playwright'); const [w, h] = process.argv.slice(2, 4).map(Number); const phone = w < 600; const at = process.env.AT || 4824;
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 1.4 : 1 }); const p = await c.newPage(); p.setDefaultTimeout(5000); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const tap = async (s) => { const l = (typeof s === 'string' ? p.locator(s) : s).first(); await (phone ? l.tap() : l.click()); }; const shot = async (n, ms = 700) => { await p.waitForTimeout(ms); await p.screenshot({ path: `q/v18/${w}-${n}.png` }); }; const T = async (n, f) => { try { await f(); await shot(n); } catch (e) { console.log('FAILED', n, e.message.slice(0, 200)); } };
  await p.goto(`http://127.0.0.1:${at}/#rings`); await p.waitForSelector('.ca-tiles img');
  await T('1end', async () => { await tap(p.locator('.ca-subs button:text-is("Adjustable rings")')); await tap('.ca-look > button:has-text("Filter")'); await tap('.ca-sift button:has-text("Silver")'); await tap('.ca-sift button:has-text("Under ₹1,000")'); await tap('.ca-sift footer .ca-buy'); await p.waitForTimeout(500); await p.locator('.ca-all__end').scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 200)); });
  await T('2open', async () => { await tap(p.locator('.ca-tiles > li button')); await p.waitForSelector('.ca-slides, .ca-shots, .ca-jewel'); });
  await T('3back', async () => { await tap('.ca-trail button'); });
  await T('4less', async () => { await tap('.ca-all__end button'); });
  const go = async (x) => { await p.evaluate((x) => { location.hash = x; }, x); await p.waitForTimeout(700); };
  await T('5size', async () => { await go('baguette-eternity-band'); }); await T('5how', async () => { await tap('.ca-first__foot .ca-ring .ca-link'); });
  await T('6out', async () => { await go('cushion-solitaire-ring'); });
  await T('7prism', async () => { await go('prism-riviere-bracelet'); });
  await T('8wider', async () => { await go('navy-baguette-bracelet'); await tap(p.locator('.ca-parts button', { hasText: 'Size' })); }); await shot('8wider', 900);
  await T('9adjust', async () => { await go('triad-two-finger-ring'); await tap(p.locator('.ca-parts button', { hasText: 'Size' })); }); await shot('9adjust', 900);
  await T('10menu', async () => { await go(''); await tap(phone ? '[aria-label="Menu"]' : '.ca-head__find'); });
  await T('11found', async () => { if (phone) return; await p.locator('.ca-menu input').fill('pearl'); });
  console.log(w, errs.slice(0, 3)); await b.close(); })();
