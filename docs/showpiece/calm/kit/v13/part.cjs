/* parts of a page: node r22/part.cjs <out> <w> <h> <handle> <selector…>  (AT=port) */
const { chromium } = require('playwright'); (async () => { const [out, w, h, k, ...S] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const E = []; p.on('pageerror', (e) => E.push(String(e)));
  await p.goto(`http://127.0.0.1:${process.env.AT || 4823}/#${k}`); await p.waitForTimeout(2600); let i = 0;
  for (const s of S) { if (s === '-') { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500); } else { const l = p.locator(s).first(); await l.evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 56)); await p.waitForTimeout(1500); } await p.screenshot({ path: `${out}-${k}-${i++}.png` }); }
  console.log(k, E.length, E[0] || ''); await b.close(); })();
