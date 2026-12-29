/* What a page's `load` event waits for on a slow line. BASE=https://127.0.0.1:5853 node whatload.cjs <path> … ; the files that were asked for before it, in the order they came in */
const { chromium } = require("playwright"); const { guard } = require("../../study/sp.cjs"); const BASE = process.env.BASE || "https://127.0.0.1:5853";
(async () => { const b = await chromium.launch(); const q = process.argv.slice(2);
  const lane = async () => { for (let path; (path = q.shift()); ) { const c = await b.newContext({ viewport: { width: 390, height: Number(process.env.H || 844) }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true }); await c.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
    const p = await c.newPage(); await guard(p, [], { cartDelay: 200 }); const cdp = await c.newCDPSession(p); await cdp.send("Network.enable"); const kb = {}, id = {}, prio = {};
    cdp.on("Network.requestWillBeSent", (e) => { id[e.requestId] = e.request.url; prio[e.request.url] = e.request.initialPriority; }); cdp.on("Network.loadingFinished", (e) => (kb[id[e.requestId]] = Math.round(e.encodedDataLength / 102.4) / 10));
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 1.6e6 / 16 }); if (process.env.CPU) await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.CPU) });
    await p.goto(BASE + path, { waitUntil: "load", timeout: 40000 }); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; return { load: Math.round(n.loadEventStart), dom: Math.round(n.domContentLoadedEventStart), all: performance.getEntriesByType("resource").map((e) => [Math.round(e.startTime), Math.round(e.responseEnd), e.initiatorType, e.name]) }; });
    console.log(`\n${path}  load at ${r.load}, document read at ${r.dom}`); for (const [s, e, t, u] of r.all.filter((x) => x[0] < r.load && x[1] <= r.load + 40).sort((x, y) => x[1] - y[1])) console.log(`  ${String(s).padStart(5)} → ${String(e).padStart(5)} ${String(kb[u] ?? "?").padStart(6)} KB ${(prio[u] || "").padEnd(9)} ${t.padEnd(7)} ${u.replace(BASE, "").slice(0, 90)}`);
    await c.close(); } };
  await Promise.all([lane(), lane()]); await b.close(); })();
