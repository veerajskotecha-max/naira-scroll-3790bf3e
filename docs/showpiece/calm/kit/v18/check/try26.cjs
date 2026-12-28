/* AT=4826 node q/try26.cjs <part> <of> <out> <w> <h> [handles…]   taps "Try it on" on the page of each piece, waits for the camera, and takes the window; reports what is not where it should be */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [part, of, out, w, h, ...only] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  let M = JSON.parse(fs.readFileSync('app3/src/more.json')).map((p) => p.handle); if (only.length) M = only; M = M.filter((_, i) => i % +of === +part);
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR || 1), hasTouch: +w < 900, isMobile: +w < 900, reducedMotion: process.env.CALM ? 'reduce' : 'no-preference' }); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const J = {};
  for (const x of M) {
    try {
      await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/#${x}`); await p.waitForSelector('.ca-parts button', { timeout: 15000 });
      const tab = p.locator('.ca-parts button', { hasText: 'Try it on' }).first(); await (+w < 900 ? tab.tap() : tab.click());
      await p.waitForSelector('.ca-three__her', { timeout: 15000 }); await p.waitForFunction(() => document.querySelector('.ca-three[data-near]'), null, { timeout: 6000 }).catch(() => 0); await p.waitForTimeout(950);
      J[x] = await p.evaluate(() => { const t = document.querySelector('.ca-three').getBoundingClientRect(); const bars = Math.max(...[...document.querySelectorAll('.ca-head, .ca-parts')].map((e) => e.getBoundingClientRect().bottom)); const her = document.querySelector('.ca-three__her'); const L = [...her.querySelectorAll('span')].map((s) => { const r = s.getBoundingClientRect(); const i = s.querySelector('img'); return [i.getAttribute('src').replace('./p/', ''), Math.round(r.left - t.left), Math.round(r.top - t.top), Math.round(r.width), Math.round(r.height), i.naturalWidth > 0]; }); return { top: Math.round(t.top - bars), h: Math.round(t.height), w: Math.round(t.width), foot: Math.round(innerHeight - t.bottom), near: document.querySelector('.ca-three').dataset.near, L }; });
      await p.screenshot({ path: `${out}/${x}.jpg`, type: 'jpeg', quality: 86 });
    } catch (e) { J[x] = { fault: String(e).slice(0, 160) }; }
  }
  fs.writeFileSync(`${out}/_${part}.json`, JSON.stringify(J)); console.log(part, Object.keys(J).length, 'errors', errs.length, errs.slice(0, 3), Object.entries(J).filter(([, v]) => v.fault).slice(0, 4)); await b.close();
})();
