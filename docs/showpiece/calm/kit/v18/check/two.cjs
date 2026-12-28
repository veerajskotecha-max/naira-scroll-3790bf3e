/* AT=4826 node q/two.cjs <out> : opening page on phone and computer, and a page with colours on a computer */
const { chromium } = require('playwright'); const fs = require('fs'); const [out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [n, w, h, hash] of [['phone-shop', 393, 746, ''], ['comp-shop', 1440, 900, ''], ['comp-emerald', 1440, 900, 'baguette-eternity-band'], ['comp-prism', 1440, 900, 'prism-riviere-bracelet'], ['phone-prism', 393, 746, 'prism-riviere-bracelet']]) {
    const ph = w < 900; const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: ph ? 2 : 1, hasTouch: ph, isMobile: ph, reducedMotion: 'reduce' }); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(String(e))); await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/${hash ? '#' + hash : ''}`); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 90 }); await c.close(); }
  console.log('errors', errs); await b.close(); })();
