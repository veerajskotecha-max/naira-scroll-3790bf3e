/* How it loads on a slow phone line with a slow phone, and how smooth the gesture is: node load.cjs [port] */
const { chromium } = require('playwright');
(async () => {
  const port = process.argv[2] || 4814;
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const got = [];
  const t0 = Date.now();
  cdp.on('Network.loadingFinished', (e) => got.push([Date.now() - t0, e.encodedDataLength]));
  await p.addInitScript(() => {
    window.__l = { shift: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__l.lcp = Math.round(e.startTime)))).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__l.shift += e.value))).observe({ type: 'layout-shift', buffered: true });
  });
  await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'commit' });
  await p.waitForSelector('.ca-jewel[data-in]', { timeout: 30000 });
  const at = Date.now() - t0;
  const kb = (t) => Math.round(got.filter((g) => g[0] <= t).reduce((n, g) => n + g[1], 0) / 1024);
  console.log(`the jewel is there after ${(at / 1000).toFixed(1)} s, ${kb(at)} KB loaded by then`);
  const paint = await p.evaluate(() => performance.getEntriesByType('paint').map((e) => `${e.name} ${Math.round(e.startTime)}`).join(', '));
  await p.waitForTimeout(3000);
  console.log(paint, JSON.stringify(await p.evaluate(() => window.__l)));
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await p.waitForTimeout(2500);
  /* the gesture, with the slow processor still on */
  await p.evaluate(() => {
    window.__f = [];
    let last = performance.now();
    const step = (t) => { window.__f.push(t - last); last = t; window.__r = requestAnimationFrame(step); };
    window.__r = requestAnimationFrame(step);
  });
  const T = (type, X, Y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: X, y: Y }] });
  for (let round = 0; round < 3; round++) {
    let X = 290;
    await T('touchStart', X, 230);
    for (let i = 0; i < 24; i++) { X -= 9; await T('touchMove', X, 230); await p.waitForTimeout(14); }
    await T('touchEnd', X, 230);
    await p.waitForTimeout(500);
  }
  const f = await p.evaluate(() => { cancelAnimationFrame(window.__r); return window.__f.slice(1); });
  f.sort((x, y) => x - y);
  console.log(`gesture: ${f.length} frames, middle ${f[f.length >> 1].toFixed(1)} ms, slowest twentieth ${f[Math.floor(f.length * 0.95)].toFixed(1)} ms, longest ${f[f.length - 1].toFixed(0)} ms`);
  await b.close();
})();
