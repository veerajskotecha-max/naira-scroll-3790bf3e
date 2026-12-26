/* The bag in every state on one phone: empty, a bracelet, two, three, with the free chain; a ring with a bracelet; and with a pincode typed. node bagall.cjs <w>x<h> <folder> */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [size, out] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const run = async (first, pin, steps) => {
    const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 160)));
    await p.goto(`http://127.0.0.1:${process.env.PORT || 4818}/#${first}`); await p.waitForSelector('.ca-jewel[data-in]');
    if (pin) { const f = p.locator('.ca-pin input'); await f.evaluate((e) => { const o = e.closest('.ca-fold'); const btn = o && o.querySelector('h3 button'); if (btn && btn.getAttribute('aria-expanded') !== 'true') btn.click(); }); await p.waitForTimeout(400); await f.fill(pin); await p.waitForTimeout(200); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); }
    const look = async (n) => {
      await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${n}.png` });
      const r = await p.evaluate(() => {
        const R = (e) => e.getBoundingClientRect(); const bad = []; const T = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
        const lines = (e) => new Set([...(() => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects(); })()].map((r) => Math.round(r.top / 6))).size;
        for (const li of document.querySelectorAll('.ca-gains li')) { const right = Math.max(...[...li.querySelectorAll('b, small')].map((e) => T(e).right)); if (right > R(li).right + 0.5) bad.push(`reward words out by ${(right - R(li).right).toFixed(1)}`); }
        for (const k of document.querySelectorAll('.ca-bag__keep')) { const t = T(k); const li = R(k.closest('li')); if (t.right > li.right + 0.5) bad.push(`size words out by ${(t.right - li.right).toFixed(1)}`); const pr = k.closest('li').querySelector('.ca-price'); const p = T(pr); if (t.right > p.left && t.top < p.bottom - 1) bad.push(`size words over the price (${t.top.toFixed(0)} < ${p.bottom.toFixed(0)})`); }
        const tr = [...document.querySelectorAll('.ca-trust > span')].map((e) => [lines(e), Math.round(T(e).width)]); if (tr.some(([n]) => n > 1)) bad.push('trust line in two');
        for (const e of document.querySelectorAll('.ca-bag .ca-sum p > span')) if (R(e).height > 32) bad.push('sum in two lines: ' + e.innerText);
        for (const e of document.querySelectorAll('.ca-bag button')) { const r = R(e); const a = getComputedStyle(e, '::after'); const more = a.content !== 'none' && a.position === 'absolute' ? 26 : 0; if (r.width && r.height + more < 43.5) bad.push(`low button ${e.innerText || e.ariaLabel} ${(r.height + more).toFixed(0)}`); }
        const s = document.querySelector('.ca-bag__scroll'); const h3 = document.querySelector('.ca-next h3');
        return { gains: [...document.querySelectorAll('.ca-gains li')].map((e) => e.innerText.replace(/\s+/g, ' ')), say: h3 && h3.innerText.replace(/\s+/g, ' '), rows: [...document.querySelectorAll('.ca-bag__rows > li')].map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 110)), sum: [...document.querySelectorAll('.ca-bag .ca-sum p')].map((e) => e.innerText.replace(/\s+/g, ' ')), trust: tr, pay: document.querySelector('.ca-trust')?.innerText.split('\n').pop(), room: s.clientHeight, all: s.scrollHeight, wide: document.documentElement.scrollWidth - innerWidth, bad };
      });
      console.log(size, n, JSON.stringify(r));
    };
    await steps(p, look); await p.close();
  };
  const add = (p) => p.locator('.ca-next li button').first().evaluate((e) => e.click());
  await run('navy-baguette-bracelet', '', async (p, look) => {
    await p.locator('.ca-top button[aria-label*="bag" i], header button[aria-label*="bag" i]').first().click(); await look('0-empty'); await p.locator('.ca-bag .ca-buy').click(); await p.waitForTimeout(500);
    await p.locator('.ca-first .ca-buy').click(); await look('1-one'); await add(p); await p.waitForTimeout(500); await look('2-two'); await add(p); await p.waitForTimeout(500); await look('3-three');
    await p.evaluate(() => { const s = document.querySelector('.ca-bag__scroll'); s.scrollTop = s.scrollHeight; }); await look('4-three-low'); await add(p); await p.waitForTimeout(500); await look('5-chain'); await p.evaluate(() => { const s = document.querySelector('.ca-bag__scroll'); s.scrollTop = s.scrollHeight; }); await look('6-chain-low');
  });
  await run('lilac-papillon-ring', '400001', async (p, look) => { await p.locator('.ca-first .ca-buy').click(); await look('7-ring-cod'); });
  await run('emerald-carre-bracelet', '781001', async (p, look) => { await p.locator('.ca-first .ca-buy').click(); await look('8-carre-online'); });
  await b.close();
})();
