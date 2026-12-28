/* AT=4826 node q/weight.cjs <handles…> : what a phone has loaded after the first screen, after the try-on and at the page's end (pictures in KB) */
const { chromium } = require('playwright'); const at = process.env.AT || 4826;
(async () => { const b = await chromium.launch();
  for (const h of process.argv.slice(2)) { const c = await b.newContext({ viewport: { width: 393, height: 746 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }); const p = await c.newPage(); let kb = 0, n = 0; const L = []; const big = [];
    p.on('response', async (r) => { if (!/\.(webp|jpg|png)/.test(r.url())) return; try { const s = (await r.body()).length / 1024; kb += s; n++; big.push([Math.round(s), r.url().split('/').pop()]); } catch {} });
    const t0 = Date.now(); await p.goto(`http://127.0.0.1:${at}/#${h}`); await p.waitForTimeout(2500); L.push(['first', n, Math.round(kb)]);
    await p.locator('.ca-three').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(2500); L.push(['try-on', n, Math.round(kb)]);
    const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 500) { await p.evaluate((q) => scrollTo(0, q), y); await p.waitForTimeout(120); } await p.waitForTimeout(1500); L.push(['end', n, Math.round(kb)]);
    console.log(h, JSON.stringify(L), big.sort((a, z) => z[0] - a[0]).slice(0, 8).map((x) => x.join(' ')).join(' | ')); await c.close(); }
  await b.close(); })();
