/* load.cjs <out> <w> <h> <kbit/s> [hash] [port]: the first seconds on a slow connection and a slow phone, with a picture at each moment and what had arrived by then. */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, w, h, kbit, hash = "", port = "4811"] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (+kbit * 1000) / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const got = [];
  cdp.on("Network.responseReceived", (e) => got.push({ id: e.requestId, url: e.response.url.split("/").pop().slice(0, 40) }));
  const t0 = Date.now();
  cdp.on("Network.loadingFinished", (e) => { const g = got.find((x) => x.id === e.requestId); if (g) (g.at = Date.now() - t0), (g.kb = Math.round(e.encodedDataLength / 1024)); });
  await p.goto(`http://127.0.0.1:${port}/${hash}`, { waitUntil: "commit" });
  for (const at of [400, 900, 1500, 2200, 3000, 4500, 6500]) {
    const wait = at - (Date.now() - t0);
    if (wait > 0) await p.waitForTimeout(wait);
    await p.screenshot({ path: `${out}/${String(at).padStart(5, "0")}.png` }).catch(() => {});
  }
  const v = await p.evaluate(() => ({ fcp: Math.round(performance.getEntriesByType("paint").find((x) => x.name === "first-contentful-paint")?.startTime ?? 0) }));
  console.log(`first paint ${v.fcp} ms;`, got.filter((g) => g.at).map((g) => `${g.url} ${g.kb}KB@${(g.at / 1000).toFixed(1)}s`).join(", "));
  await b.close();
})();
