/* AT=4826 node q/wide26.cjs <out> <w> <h> <part> <of> [handles…] : the photographs of a product page on a computer, all of the gallery in one picture (scaled down), after every photo is in */
const { chromium } = require('playwright'); const fs = require('fs'); const [out, w, h, part, of, ...H] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const M = (H.length ? H : require('../app3/src/more.json').map((p) => p.handle)).filter((_, i) => i % +of === +part);
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR || 1), reducedMotion: 'reduce' })).newPage(); const bad = []; let at = ''; p.on('pageerror', (e) => bad.push(at + ' ' + String(e).slice(0, 120)));
  await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/`); await p.waitForTimeout(400);
  for (at of M) { await p.evaluate((x) => { location.hash = x; }, at); await p.waitForFunction((x) => location.hash === '#' + x && document.querySelector('.ca-shots img'), at, { timeout: 6000 }).catch(() => bad.push(at + ' no gallery'));
    await p.waitForTimeout(120); await p.evaluate(async () => { scrollTo(0, 0); const j = document.querySelector('.ca-shots'); const I = [...(j ? j.querySelectorAll('img') : [])]; I.forEach((i) => { i.loading = 'eager'; }); await Promise.race([Promise.all(I.map((i) => i.decode().catch(() => 0))), new Promise((r) => setTimeout(r, 2500))]); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    await p.waitForTimeout(120); const box = await p.evaluate(() => { const r = document.querySelector('.ca-shots').getBoundingClientRect(); return { x: 0, y: 0, width: innerWidth, height: Math.min(r.bottom + 8, 2600) }; });
    await p.screenshot({ path: `${out}/${at}.jpg`, type: 'jpeg', quality: 84, clip: box, fullPage: true }); }
  console.log(part, M.length, 'faults', JSON.stringify(bad)); await b.close(); })();
