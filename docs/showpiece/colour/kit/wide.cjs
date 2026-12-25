/* node wide.cjs [w h] [handle…]   which elements stick out of the page sideways */
const { chromium } = require("playwright");
const [w = 390, h = 844, ...hs] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: true, hasTouch: true });
  for (const n of hs.length ? hs : ["navy-baguette-bracelet"]) {
    const p = await c.newPage(); await p.goto(`http://127.0.0.1:4811/#${n}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(500);
    console.log(n, await p.evaluate(() => {
      const W = document.documentElement.clientWidth, out = [];
      const clipped = (el) => { for (let q = el.parentElement; q; q = q.parentElement) { const s = getComputedStyle(q); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) return true; } return false; };
      document.querySelectorAll("body *").forEach((el) => { const r = el.getBoundingClientRect(); if (r.right > W + 1 && r.width && !clipped(el)) out.push([el.className?.baseVal ?? el.className, Math.round(r.left), Math.round(r.right)]); });
      return JSON.stringify({ inner: [innerWidth, innerHeight], client: W, scroll: document.documentElement.scrollWidth, out: out.slice(0, 12) });
    }));
    await p.close();
  }
  await b.close();
})();
