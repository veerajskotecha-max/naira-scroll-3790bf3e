// where the last row of a list ends and what follows it, at several widths
const { chromium } = require('playwright'); const { start } = require('./lib.cjs');
(async () => { const browser = await chromium.launch();
  await Promise.all([[390, 844], [1440, 900]].map(async ([w, h]) => { const { page: p, go, close } = await start(w, h, { calm: true, browser });
    for (const path of ['/jewellery', '/jewellery/collections/rings', '/jewellery/collections/pearl-jewellery']) { await go(path); await p.waitForTimeout(1500);
      for (let i = 0; i < 40; i++) { const more = await p.evaluate(() => { const y = scrollY; scrollTo(0, 1e6); return scrollY !== y; }); await p.waitForTimeout(120); if (!more) break; }
      const m = await p.evaluate(() => { const r = (s) => { const e = [...document.querySelectorAll(s)].filter((x) => x.offsetHeight).pop(); if (!e) return null; const b = e.getBoundingClientRect(); return [s, Math.round(b.top + scrollY), Math.round(b.bottom + scrollY)]; }; return [r('.ca-tiles'), r('.ca-tile'), r('.ca-all__end'), r('.ca-all'), r('.ca-reads'), r('.ca-foot'), document.documentElement.scrollHeight, document.querySelector('.ca-all__end')?.innerText]; });
      console.log(w, path, JSON.stringify(m)); const y = m[4] ? m[4][1] : 0; await p.evaluate((y) => scrollTo(0, y), y - h * .55); await p.waitForTimeout(500); await p.screenshot({ path: `ship/pic/end-${w}-${path.split('/').pop()}.png` }); }
    await close(); })); await browser.close(); })();
