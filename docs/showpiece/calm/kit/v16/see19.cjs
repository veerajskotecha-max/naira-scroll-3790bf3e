/* AT=4824 node r25/see19.cjs <w> <h> : the places round 9 named */
const { chromium } = require('playwright'); const [w, h] = process.argv.slice(2, 4).map(Number); const phone = w < 600; const at = process.env.AT || 4824;
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 1.4 : 1 }); const p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', (e) => console.log('ERR', e.message));
  const tap = async (s) => { const l = (typeof s === 'string' ? p.locator(s) : s).first(); await (phone ? l.tap() : l.click()); }; const shot = async (n, ms = 900) => { await p.waitForTimeout(ms); await p.screenshot({ path: `q/v19/${w}-${n}.png` }); }; const T = async (n, f) => { try { await f(); await shot(n); } catch (e) { console.log('FAILED', n, e.message.slice(0, 200)); } };
  const go = async (x) => { await p.evaluate((x) => { location.hash = x; }, x); await p.waitForTimeout(700); await p.evaluate(() => scrollTo(0, 0)); };
  await p.goto(`http://127.0.0.1:${at}/`); await p.waitForSelector('.ca-tiles img'); await shot('1all', 1500);
  await T('2neck', async () => { await go('necklaces'); });
  await T('3her', async () => { await tap('.ca-look [role=radio]:nth-child(2)'); await p.waitForTimeout(1200); });
  await T('4filter', async () => { await tap('.ca-look [role=radio]:nth-child(1)'); await go('bracelets'); await tap('.ca-look > button:has-text("Filter")'); await tap('.ca-sift button:has-text("Green")'); await tap('.ca-sift footer .ca-buy'); });
  await T('5found', async () => { await tap('.ca-head button[aria-label*="earch"]'); await p.locator('.ca-menu input').fill('blue bracelet'); });
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await T('6green', async () => { await go('baguette-tennis-bracelet'); await tap(p.locator('.ca-marks button[aria-label*="Emerald"], .ca-marks button:has-text("Emerald")')); });
  await T('7bar', async () => { await tap(p.locator(phone ? '.ca-parts button' : '.ca-trail li button', { hasText: 'Size' })); await p.waitForTimeout(700); });
  await T('8foot', async () => { await p.evaluate(() => scrollTo(0, 1e6)); });
  await T('9halo', async () => { await go('cushion-halo-ring'); });
  await b.close(); })();
