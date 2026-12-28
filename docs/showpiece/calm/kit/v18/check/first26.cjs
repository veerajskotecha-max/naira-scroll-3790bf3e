/* AT=4826 [DPR=2] node q/first26.cjs <out> <w> <h> <part> <of> [handles…] : the first screen as it stands after its photo is in */
const { chromium } = require('playwright'); const fs = require('fs'); const [out, w, h, part, of, ...H] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const M = (H.length ? H : require('../app3/src/more.json').map((p) => p.handle)).filter((_, i) => i % +of === +part);
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR || 1), isMobile: +w < 900, hasTouch: +w < 900, reducedMotion: 'reduce' })).newPage(); const bad = []; p.on('pageerror', (e) => bad.push(String(e).slice(0, 120)));
  await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/`); await p.waitForTimeout(400);
  for (const x of M) { await p.evaluate((x) => { location.hash = x; }, x); await p.waitForFunction((x) => location.hash === '#' + x && document.querySelector('.ca-jewel[data-in]'), x, { timeout: 6000 }).catch(() => bad.push(x + ' no photo'));
    await p.evaluate(async () => { const j = document.querySelector('.ca-jewel'); await Promise.all([...(j ? j.querySelectorAll('img') : [])].map((i) => i.decode().catch(() => 0))); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    await p.waitForTimeout(160); await p.screenshot({ path: `${out}/${x}.jpg`, type: 'jpeg', quality: 86 }); }
  console.log(part, M.length, 'faults', JSON.stringify(bad)); await b.close(); })();
