/* AT=4826 node q/colours26.cjs <out> <w> <h> <part> <of> [handles…] : the first screen of every other colour a piece can be had in */
const { chromium } = require('playwright'); const fs = require('fs'); const [out, w, h, part, of, ...H] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const W = require('../app3/src/worn.json'); const M = (H.length ? H : require('../app3/src/more.json').filter((p) => W[p.handle] || p.choice).map((p) => p.handle)).filter((_, i) => i % +of === +part);
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +w, height: +h }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })).newPage(); const bad = []; let n = 0; p.on('pageerror', (e) => bad.push(String(e).slice(0, 120)));
  await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/`); await p.waitForTimeout(300);
  for (const x of M) { await p.evaluate((x) => { location.hash = x; }, x); await p.waitForFunction((x) => location.hash === '#' + x && document.querySelector('.ca-jewel[data-in]'), x, { timeout: 6000 }).catch(() => bad.push(x + ' no photo'));
    const N = await p.evaluate(() => document.querySelectorAll('.ca-first__foot .ca-marks button').length);
    for (let i = 0; i < N; i++) { const say = await p.evaluate((i) => { const e = document.querySelectorAll('.ca-first__foot .ca-marks button')[i]; if (!e || e.getAttribute('aria-checked') === 'true') return ''; e.click(); return e.getAttribute('aria-label') || e.title || String(i); }, i); if (!say) continue; await p.waitForTimeout(200); if (await p.evaluate((x) => location.hash !== '#' + x, x)) break;
      await p.evaluate(async () => { const j = document.querySelector('.ca-jewel'); await Promise.all([...j.querySelectorAll('img')].map((i) => i.decode().catch(() => 0))); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }); await p.waitForTimeout(120);
      await p.screenshot({ path: `${out}/${x}~${say.replace(/[^A-Za-z]+/g, '-').slice(0, 18)}.jpg`, type: 'jpeg', quality: 86 }); n++; } }
  console.log(part, n, 'faults', JSON.stringify(bad)); await b.close(); })();
