/* Every hand piece on her, on the pages of three necklaces and of the hand pieces themselves: PORT=4818 node looks.cjs <folder> <page>:<piece|-> ... */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [out, ...list] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  let n = 0;
  for (const one of list) {
    const [page, piece] = one.split(':'); await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.PORT || 4818}/#${page}`); await p.waitForSelector('.ca-jewel[data-in]');
    if (piece && piece !== '-') { const k = await p.evaluate((w) => { const e = [...document.querySelectorAll('.ca-row button, .ca-row [role=radio]')].find((e) => (e.getAttribute('aria-label') || '').toLowerCase().includes(w)); if (e) e.click(); return !!e; }, piece.replace(/_/g, ' ')); if (!k) console.log('not there', one); }
    await p.locator('.ca-wear').evaluate((e) => scrollTo(0, scrollY + e.getBoundingClientRect().top - 60)); await p.waitForTimeout(900);
    const box = await p.locator('.ca-three').first().boundingBox(); n++; const f = `${out}/${String(n).padStart(2, '0')}.png`; await p.screenshot({ path: f, clip: { x: 0, y: box.y, width: 390, height: Math.min(box.height, 844 - box.y) } }); console.log(f, one, Math.round(box.height));
  }
  await b.close();
})();
