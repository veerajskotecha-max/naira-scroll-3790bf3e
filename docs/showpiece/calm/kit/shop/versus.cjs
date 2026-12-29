/* Several versions of the shop on the same footing: same machine, same network, same slow phone, runs mixed. The middle value of each.
   node versus.cjs <slow|good> <runs> <name>=<base>,<name>=<base> <path>…      env: CPU=4 LANES=2 */
const { chromium } = require("playwright"); const { guard } = require("../../study/sp.cjs");
const [net, runs, versions, ...paths] = process.argv.slice(2); const V = versions.split(",").map((x) => x.split(/=(.*)/s).slice(0, 2)); const CPU = Number(process.env.CPU || 4);
const NET = { slow: [150, 1.6e6], good: [70, 9e6], fast: [30, 40e6] }[net]; const mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
(async () => {
  const jobs = []; for (let i = 0; i < Number(runs); i++) for (const path of paths) for (const [name, base] of V) jobs.push([name, base, path]); const got = {};
  const lane = async () => { const b = await chromium.launch(); for (let job; (job = jobs.shift()); ) { const [name, base, path] = job;
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true });
    await c.addInitScript(() => { Object.defineProperty(navigator, "webdriver", { get: () => false }); const v = (window.__v = { lcp: [], cls: 0, fcp: 0, long: [] });
      const see = (type, f) => new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true });
      see("largest-contentful-paint", (e) => v.lcp.push([Math.round(e.startTime), (e.element?.tagName || "") + "." + String(e.element?.className || "").slice(0, 24), (e.url || "").split("/").pop().slice(0, 40)]));
      see("layout-shift", (e) => { if (!e.hadRecentInput) v.cls += e.value; }); see("paint", (e) => { if (e.name === "first-contentful-paint") v.fcp = Math.round(e.startTime); }); see("longtask", (e) => v.long.push([Math.round(e.startTime), Math.round(e.duration)]));
      document.addEventListener("DOMContentLoaded", () => { const root = document.getElementById("root"); const first = root?.firstElementChild; if (first) new MutationObserver((l, o) => { if (!first.isConnected) { v.app = Math.round(performance.now()); o.disconnect(); } }).observe(root, { childList: true, subtree: true }); }); });
    const p = await c.newPage(); await guard(p, [], { cartDelay: 250 }); const cdp = await c.newCDPSession(p); await cdp.send("Network.enable"); let bytes = 0, files = 0; const at = []; const t0 = Date.now();
    cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; files++; at.push([Date.now() - t0, e.encodedDataLength]); });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: NET[0], downloadThroughput: NET[1] / 8, uploadThroughput: NET[1] / 16 }); if (CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    try { await p.goto(base + path, { waitUntil: "commit", timeout: 45000 }); const t1 = Date.now(); while (Date.now() - t1 < (net === "slow" ? 9000 : 6000)) { await p.waitForTimeout(250); if (await p.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; const end = Math.max(window.__v.app || Infinity, n.loadEventEnd || Infinity, window.__v.lcp.at(-1)?.[0] || 0); return performance.now() > end + 900; })) break; }
      const v = await p.evaluate(() => ({ ...window.__v, ttfb: Math.round(performance.getEntriesByType("navigation")[0].responseStart), load: Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd) })); const last = v.lcp.at(-1) || [0];
      ((got[path] ??= {})[name] ??= []).push({ ttfb: v.ttfb, fcp: v.fcp, lcp: last[0], what: last.slice(1).join(" "), app: v.app || 0, load: v.load, cls: v.cls, busy: v.long.reduce((a, [, d]) => a + d - 50, 0), worst: Math.max(0, ...v.long.map((x) => x[1])), kb: Math.round(bytes / 1024), files });
    } catch (e) { console.log(name, path, "STOPPED", String(e).slice(0, 140)); } await c.close(); } await b.close(); };
  await Promise.all(Array.from({ length: Number(process.env.LANES || 2) }, lane));
  for (const path of paths) { console.log(`\n${net} ${path}`); for (const [name] of V) { const a = got[path]?.[name] || []; if (!a.length) continue; const m = (k) => mid(a.map((x) => x[k])); const like = a.find((x) => x.lcp === m("lcp"));
    console.log(`  ${name.padEnd(9)} first seen ${String(m("fcp")).padStart(5)} | main picture ${String(m("lcp")).padStart(5)} | page's program ready ${String(m("app")).padStart(5)} | all loaded ${String(m("load")).padStart(5)} | busy ${String(m("busy")).padStart(5)} (longest ${String(m("worst")).padStart(4)}) | moved ${m("cls").toFixed(3)} | ${m("kb")} KB, ${m("files")} files | ${like.what} | ${a.map((x) => x.lcp).join("/")}`); } }
})();
