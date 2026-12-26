/* What moves while the page loads, and when: node shift.cjs <w>x<h> [handle] [slow]  (slow connection and processor) */
const { chromium } = require('playwright');
(async () => {
  const [size, x = 'navy-baguette-bracelet'] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(() => { window.moved = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.moved.push({ at: Math.round(e.startTime), by: +e.value.toFixed(4), touched: e.hadRecentInput, what: e.sources.map((s) => { const n = s.node; const el = n?.nodeType === 1 ? n : n?.parentElement; const r = (q) => [q.x, q.y, q.width, q.height].map(Math.round).join(','); return `${el?.tagName}.${el?.className?.baseVal ?? el?.className} ${r(s.previousRect)} -> ${r(s.currentRect)}`; }) }))).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`); await p.waitForSelector('.ca-jewel[data-in]', { timeout: 40000 }); await p.waitForTimeout(5000);
  const m = await p.evaluate(() => window.moved); console.log(size, x, 'in all', m.reduce((n, e) => n + e.by, 0).toFixed(4)); m.forEach((e) => console.log(' ', e.at, e.by, e.touched ? '(touched)' : '', '\n     ', e.what.join('\n      ')));
  await b.close();
})();
