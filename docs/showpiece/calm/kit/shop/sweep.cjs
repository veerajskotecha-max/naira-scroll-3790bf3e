/* Every product page and every list of the live shop, once each, on a slow phone: how soon is something seen, how soon the main photograph, how soon all is loaded, does anything move.
   BASE=https://nairaflore.com LANES=2 node sweep.cjs <out.json> <path>…   or   ALL=1 node sweep.cjs <out.json> */
const { chromium } = require("playwright"); const fs = require("fs"); const { guard } = require("../../study/sp.cjs");
const BASE = process.env.BASE || "https://nairaflore.com", out = process.argv[2]; let list = process.argv.slice(3);
if (process.env.ALL) { const P = JSON.parse(fs.readFileSync("S/quick/src/data/calm/index.json", "utf8")).pieces; const names = (Array.isArray(P) ? P : Object.entries(P).map(([k, v]) => ({ handle: k, ...v }))).map((p) => p.handle);
  list = ["/", "/jewellery", ...["earrings", "necklaces", "bracelets", "rings"].map((k) => `/jewellery/collections/${k}`), "/gifting", "/customize", ...names.map((n) => `/jewellery/${n}`)]; }
const NET = [150, 1.6e6], CPU = 4; const got = []; const todo = [...list];
(async () => {
  const lane = async () => { const b = await chromium.launch(); for (let path; (path = todo.shift()); ) {
    const c = await b.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await c.addInitScript(() => { Object.defineProperty(navigator, "webdriver", { get: () => false }); const v = (window.__v = { lcp: [], cls: 0, fcp: 0 });
      const see = (type, f) => new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true });
      see("largest-contentful-paint", (e) => v.lcp.push([Math.round(e.startTime), (e.element?.tagName || ""), (e.url || "").split("/").pop().slice(0, 50)]));
      see("layout-shift", (e) => { if (!e.hadRecentInput) v.cls += e.value; }); see("paint", (e) => { if (e.name === "first-contentful-paint") v.fcp = Math.round(e.startTime); }); });
    const p = await c.newPage(); const errors = []; await guard(p, errors, { cartDelay: 250 }); const cdp = await c.newCDPSession(p); await cdp.send("Network.enable"); let bytes = 0; cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: NET[0], downloadThroughput: NET[1] / 8, uploadThroughput: NET[1] / 16 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    try { const t = Date.now(); await p.goto(BASE + path, { waitUntil: "load", timeout: 45000 }); const kb = Math.round(bytes / 1024); await p.waitForTimeout(700);
      const v = await p.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; return { ...window.__v, ttfb: Math.round(n.responseStart), load: Math.round(n.loadEventEnd) }; }); const last = v.lcp[v.lcp.length - 1] || [0];
      got.push({ path, ttfb: v.ttfb, fcp: v.fcp, lcp: last[0], what: last.slice(1).join(" "), load: v.load, cls: +v.cls.toFixed(4), kb, errors: errors.length }); if (got.length % 25 === 0) console.log(got.length, "of", list.length);
    } catch (e) { got.push({ path, stopped: String(e).slice(0, 120) }); } await c.close(); } await b.close(); };
  await Promise.all(Array.from({ length: Number(process.env.LANES || 2) }, lane)); fs.writeFileSync(out, JSON.stringify(got));
  const good = got.filter((x) => !x.stopped); const q = (k, a, of) => { const s = of.map((x) => x[k]).sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * a))]; };
  for (const [name, of] of [["product pages", good.filter((x) => /^\/jewellery\/(?!collections)/.test(x.path))], ["lists", good.filter((x) => /^\/jewellery($|\/collections)/.test(x.path))], ["others", good.filter((x) => !/^\/jewellery/.test(x.path))]]) if (of.length)
    console.log(name, of.length, "| middle: seen", q("fcp", .5, of), "main photo", q("lcp", .5, of), "all loaded", q("load", .5, of), "| slowest tenth: seen", q("fcp", .9, of), "main photo", q("lcp", .9, of), "all loaded", q("load", .9, of), "| most moved", Math.max(...of.map((x) => x.cls)), "| KB", q("kb", .5, of));
  console.log("over 2.5 s main photo:", good.filter((x) => x.lcp > 2500).length, "| stopped:", got.filter((x) => x.stopped).length);
  console.log("slowest:", [...good].sort((a, b) => b.lcp - a.lcp).slice(0, 12).map((x) => `${x.path} ${x.lcp} ${x.what}`).join("\n  ")); console.log("done");
})();
