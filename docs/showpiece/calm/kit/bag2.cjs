/* The empty bag, and the bag at the narrowest phone; every control at least 44 high, nothing over anything else. node bag2.cjs <w>x<h> <out> */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [size, out] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4818}/#bold-nocturne-drops`); await p.waitForSelector('.ca-jewel[data-in]');
  const look = async (n) => {
    await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${n}.png` });
    console.log(size, n, await p.evaluate(() => {
      const R = (e) => e.getBoundingClientRect(); const bad = [];
      for (const li of document.querySelectorAll('.ca-gains li')) { const img = li.querySelector('img'); const t = [...li.querySelectorAll('b, small')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }); const right = Math.max(...t.map((r) => r.right)); if (img && getComputedStyle(img).display !== 'none' && right > R(img).left) bad.push(`words under the photo by ${(right - R(img).left).toFixed(1)}`); if (right > R(li).right + 0.5) bad.push('words out of the cell'); }
      const s = document.querySelector('.ca-bag__scroll'); return JSON.stringify({ gains: [...document.querySelectorAll('.ca-gains li')].map((e) => e.innerText.replace(/\s+/g, ' ')), room: s.clientHeight, all: s.scrollHeight, bad, wide: document.documentElement.scrollWidth - innerWidth });
    }));
  };
  await p.locator('.ca-top button[aria-label*="bag" i], header button[aria-label*="bag" i]').first().click(); await look('empty');
  await p.locator('.ca-bag .ca-buy').click(); await p.waitForTimeout(500);
  await p.locator('.ca-first .ca-buy').click(); await look('one');
  for (const n of ['two', 'three', 'four']) { if (!(await p.locator('.ca-next li').count())) break; await p.locator('.ca-next li button').first().evaluate((e) => e.click()); await p.waitForTimeout(500); await look(n); }
  await b.close();
})();
