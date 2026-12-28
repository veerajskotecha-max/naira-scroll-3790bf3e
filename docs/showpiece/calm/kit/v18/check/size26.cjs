// the Size part, and the slide with the piece on the ruler, of every page.  AT=4826 node q/size26.cjs <part> <of> <out> <w> <h> [handles]
const { chromium } = require('playwright'); const fs = require('fs');
const [part, of, out, w, h, ...only] = process.argv.slice(2); const AT = process.env.AT || 4826;
const all = JSON.parse(fs.readFileSync('app3/src/more.json')).map((p) => p.handle); const mine = (only.length ? only : all).filter((_, i) => i % +of === +part);
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR || 1), isMobile: +w < 800, hasTouch: +w < 800, reducedMotion: 'reduce' }); const p = await c.newPage(); const bad = []; p.on('pageerror', (e) => bad.push('error ' + e.message)); const R = [];
  for (const k of mine) {
    try {
      await p.goto(`http://127.0.0.1:${AT}/#${k}`, { waitUntil: 'domcontentloaded' }); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.ca-slides, .ca-turn, .ca-first, .ca-shots', { timeout: 15000 });
      const r = await p.evaluate(async () => {
        const wait = (ms) => new Promise((r) => setTimeout(r, ms)); const s = document.querySelector('.ca-real'); if (!s) return { none: true };
        s.scrollIntoView({ block: 'start' }); const im = [...s.querySelectorAll('img')]; for (let i = 0; i < 60 && im.some((x) => !x.complete || !x.naturalWidth); i++) await wait(50); await Promise.all(im.map((x) => x.decode().catch(() => 0))); await wait(90);
        const u = s.querySelector('.ca-ruler'); const d = u && u.firstElementChild.getBoundingClientRect(); const o = u && u.querySelector('ol').getBoundingClientRect();
        return { head: s.querySelector('h2').textContent, small: [...s.querySelectorAll('.ca-small')].map((x) => x.textContent)[0], on: !!u, l: d && Math.round(d.left), r: d && Math.round(d.right), tall: d && Math.round(d.height), cms: u && getComputedStyle(u).getPropertyValue('--cms'), per: d && +(d.width / +getComputedStyle(u).getPropertyValue('--cms')).toFixed(1), ol: o && Math.round(o.right), long: !!s.querySelector('.ca-long'), over: document.documentElement.scrollWidth - innerWidth };
      });
      R.push({ k, ...r });
      if (!r.none) { const s = await p.$('.ca-real'); const bb = await s.boundingBox(); await p.screenshot({ path: `${out}/${k}-size.jpg`, quality: 88, type: 'jpeg', clip: { x: 0, y: Math.max(0, bb.y - 14), width: +w, height: Math.min(+h - Math.max(0, bb.y - 14), bb.height + 14) } }); }
      if (process.env.SLIDE) {
        await p.evaluate(() => scrollTo(0, 0)); const n = await p.evaluate(() => { const q = [...document.querySelectorAll('.ca-slides__at button')].find((x) => /size$/i.test(x.textContent)); if (q) q.click(); return !!q; });
        if (n) { await p.waitForTimeout(200); await p.evaluate(async () => { const im = [...document.querySelectorAll('.ca-slides img')].filter((x) => x.complete && x.naturalWidth); await Promise.all(im.map((x) => x.decode().catch(() => 0))); }); await p.waitForTimeout(120); const j = await p.$('.ca-jewel'); const bb = await j.boundingBox(); await p.screenshot({ path: `${out}/${k}-slide.jpg`, quality: 85, type: 'jpeg', clip: { x: 0, y: bb.y, width: +w, height: Math.min(bb.height, +h - bb.y) } }); }
      }
    } catch (e) { bad.push(k + ' ' + e.message.split('\n')[0]); }
  }
  fs.writeFileSync(`${out}/r${part}.json`, JSON.stringify(R)); console.log(part, R.length, 'bad', bad.length, bad.slice(0, 4)); await b.close();
})();
