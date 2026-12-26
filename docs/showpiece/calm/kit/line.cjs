/* In how many lines the small line of every first screen is set, and where it breaks: node line.cjs [widths] */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const P = require('../app3/src/calm.json').filter((p) => p.jewel).map((p) => p.handle);
  await Promise.all((process.argv[2] || '320,360,375,390').split(',').map(async (w) => {
    const c = await b.newContext({ viewport: { width: +w, height: 640 }, isMobile: true, hasTouch: true }); const p = await c.newPage(); const out = []; let most = 0;
    for (const x of P) {
      await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/?${x}#${x}`); await p.waitForSelector('.ca-jewel[data-in]'); await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate(() => { const el = document.querySelector('.ca-first .ca-small'); const range = document.createRange(); const lines = []; const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) for (let i = 0; i < n.length; i++) { range.setStart(n, i); range.setEnd(n, i + 1); const q = range.getBoundingClientRect(); if (!q.width) continue; const l = lines.find((l) => Math.abs(l.y - q.y) < 6); if (l) { l.t += n.data[i]; l.r = Math.max(l.r, q.right); l.l = Math.min(l.l, q.left); } else lines.push({ y: q.y, t: n.data[i], l: q.left, r: q.right }); } return lines.map((l) => ({ t: l.t, w: l.r - l.l, l: l.l, r: innerWidth - l.r })); });
      most = Math.max(most, ...r.map((l) => l.w)); if (r.length > 1 || r.some((l) => l.l < 10 || l.r < 10)) out.push(`   ${x}: ${r.map((l) => l.t.trim() + ' [' + Math.round(l.w) + ']').join(' / ')}`);
    }
    console.log([`${w}: widest ${Math.round(most)}`, ...out].join('\n'));
  }));
  await b.close();
})();
