/* AT=4826 node q/close26.cjs <out> <w> <h> <handles…>   her photograph from close by and as a whole, 3 dots a pixel on a phone: <out>/<handle>-close.jpg, -whole.jpg ; says where the camera rests by itself */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [out, w, h, ...M] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const errs = []; let rest = 0;
  await Promise.all([0, 1, 2].map(async (k) => {
    const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR || 3), hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    for (const x of M.filter((_, i) => i % 3 === k)) {
      const [hd, col] = x.split('~'); await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/#${hd}`); await p.waitForSelector('.ca-parts button', { timeout: 15000 });
      if (col) await p.evaluate((c) => { const q = [...document.querySelectorAll('.ca button')].find((e) => (e.getAttribute('aria-label') || e.textContent).trim().toLowerCase().startsWith(c.toLowerCase())); q && q.click(); }, col);
      await p.evaluate(() => document.querySelector('.ca-three').scrollIntoView({ block: 'center' })); await p.waitForSelector('.ca-three__her', { timeout: 15000 }); await p.waitForTimeout(500);
      const near = await p.evaluate(() => document.querySelector('.ca-three').dataset.near); if (!near) rest++;
      const B = async (n) => { const e = await p.$('.ca-three'); await e.screenshot({ path: `${out}/${x}-${n}.jpg`, type: 'jpeg', quality: 90 }); };
      if (!process.env.CLOSE) await B('whole'); await p.evaluate(() => [...document.querySelectorAll('.ca-try button')].pop().click()); await p.waitForTimeout(500); await B('close');
    }
  })); console.log(M.length, 'pieces, whole look first on', rest, 'errors', errs.length, errs.slice(0, 3)); await b.close();
})();
