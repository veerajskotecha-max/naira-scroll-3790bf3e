// A film of the first seconds of a landing on a pre-built page, on a phone's connection and a slowed processor.
//   node film.cjs <label> <base url> <path> [seconds]
// Guarded by sp.cjs: nothing is written anywhere. Writes film/<label>/NNNN.jpg (named by milliseconds) and film/<label>.json.
const { chromium } = require('playwright'); const fs = require('fs'); const { guard } = require('./sp.cjs');
(async () => {
  const [label, base, path, secs = '7'] = process.argv.slice(2);
  const dir = `film/${label}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36' });
  const page = await ctx.newPage(); const errors = []; await guard(page, errors);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 90, downloadThroughput: 4e6 / 8, uploadThroughput: 2e6 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 3 });
  await page.addInitScript(() => {
    window.__m = { moves: [], lcp: [], long: 0, app: null, live: null };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.moves.push({ at: Math.round(e.startTime), by: +e.value.toFixed(4), input: e.hadRecentInput }); }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp.push({ at: Math.round(e.startTime), size: e.size, what: (e.element && (e.element.tagName + '.' + String(e.element.className).slice(0, 40))) || '?', url: (e.url || '').split('/').pop().slice(0, 60) }); }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.long += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
    // When the app takes the page over: #root's first child is replaced.
    const wait = () => { const r = document.getElementById('root'); if (!r) return setTimeout(wait, 5); const first = r.firstElementChild; new MutationObserver((_, o) => { if (r.firstElementChild && r.firstElementChild !== first) { window.__m.app = Math.round(performance.now()); o.disconnect(); } }).observe(r, { childList: true }); }; wait();
  });
  let t0 = null; const frames = [];
  cdp.on('Page.screencastFrame', async (f) => { frames.push({ at: f.metadata.timestamp, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.enable'); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1 });
  const started = Date.now() / 1000;
  await page.goto(base + path, { waitUntil: 'commit', timeout: 60000 });
  const nav = await page.evaluate(() => performance.timeOrigin / 1000);
  await page.waitForTimeout(Number(secs) * 1000);
  await cdp.send('Page.stopScreencast');
  const m = await page.evaluate(() => { const p = performance.getEntriesByType('paint'); return { ...window.__m, fcp: Math.round((p.find((x) => x.name === 'first-contentful-paint') || {}).startTime || 0), cls: +window.__m.moves.filter((x) => !x.input).reduce((s, x) => s + x.by, 0).toFixed(4), bytes: Math.round(performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0) / 1024) }; });
  const kept = frames.filter((f) => f.at >= nav - 0.05).map((f) => ({ ms: Math.round((f.at - nav) * 1000), data: f.data }));
  for (const f of kept) fs.writeFileSync(`${dir}/${String(Math.max(0, f.ms)).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64'));
  fs.writeFileSync(`film/${label}.json`, JSON.stringify({ ...m, frames: kept.map((f) => f.ms), errors }, null, 1));
  console.log(label, JSON.stringify({ fcp: m.fcp, lcp: m.lcp.slice(-1)[0], app: m.app, cls: m.cls, tbt: Math.round(m.long), kb: m.bytes, frames: kept.length, errors: errors.length }));
  await b.close();
})();
