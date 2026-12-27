/* AT=4824 node r25/see22.cjs <w> <h> : the places round 10 named */
const { chromium } = require('playwright'); const fs = require('fs'); const [w, h] = process.argv.slice(2, 4).map(Number); const phone = w < 600; const D = 'q/v22/'; fs.mkdirSync(D, { recursive: true });
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 1.6 : 1, reducedMotion: 'reduce' }); const p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 200)));
  const A = `http://127.0.0.1:${process.env.AT || 4824}/`; const s = (n) => p.screenshot({ path: `${D}${w}-${n}.png` }); const tap = (l) => (phone ? l.first().tap() : l.first().click()); const go = async (x) => { await p.goto(A + '#' + x); await p.reload(); await p.waitForTimeout(1300); };
  await p.goto(A); await p.waitForTimeout(900); await tap(p.locator('.ca-head button[aria-label*="earch"], .ca-head button:has-text("Search")')); await p.waitForTimeout(400); await p.keyboard.type('gren tenis'); await p.waitForTimeout(700); await s('1found');
  await tap(p.locator('.ca-found li button')); await p.waitForTimeout(1300); await s('2page');
  await tap(p.locator('.ca-parts button', { hasText: 'Size' })); await p.waitForTimeout(700); await s('3size');
  await tap(p.locator('.ca-parts button', { hasText: 'Try it on' })); await p.waitForTimeout(900); await s('4on');
  await tap(p.locator('.ca-real button', { hasText: 'Check your wrist' })); await p.waitForTimeout(500); await tap(p.locator('.ca-fit li button', { hasText: 'miss by more' })); await p.waitForTimeout(600); await s('5fit');
  await go('blush-station-bracelet'); await s('6out'); await go('cushion-halo-ring'); await s('7ring'); await go('watch-link-ring'); await s('8sizes'); await go('necklaces'); await s('9necks'); await go('rings'); await s('10rings'); console.log(w, 'done'); await b.close(); })();
