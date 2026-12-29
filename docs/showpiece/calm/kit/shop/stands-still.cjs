/* When does the page stand still on a slow phone (4 times slower than this machine)? Every stretch over 60 ms in which nothing could answer a thumb.
   AT=4843 node stands-still.cjs [<path>…]   each path opened by itself; "home>shop" goes from the home page to Shop All with a tap; "back" opens a piece from the list and goes back */
const { chromium } = require("playwright"); const { start } = require("./lib.cjs"); const RUNS = Number(process.env.RUNS || 3), CPU = Number(process.env.CPU || 4);
(async () => { const list = process.argv.slice(2).length ? process.argv.slice(2) : ["/jewellery", "home>shop", "back", "/jewellery/fine-tennis-bracelet"]; const browser = await chromium.launch(); const got = {};
  for (let r = 0; r < RUNS; r++) for (const what of list) {
    const { page, close } = await start(390, 664, { browser, calm: false });
    await page.addInitScript(() => { window.__l = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: "longtask", buffered: true }); });
    const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU }); const base = process.env.BASE || `http://127.0.0.1:${process.env.AT}`; let from = 0;
    const ready = () => page.waitForFunction(() => { const n = document.getElementById("root")?.firstElementChild; return n && Object.keys(n).some((k) => k.startsWith("__react")); }, { timeout: 30000 });
    const mark = () => page.evaluate(() => Math.round(performance.now()));
    try {
      if (what === "home>shop") { await page.goto(base + "/", { waitUntil: "load" }); await ready(); await page.waitForTimeout(3500); from = await mark(); await page.evaluate(() => [...document.querySelectorAll('a[href="/jewellery"]')].find((a) => a.getBoundingClientRect().height > 0).click()); await page.waitForTimeout(6500); }
      else if (what === "back") { await page.goto(base + "/jewellery", { waitUntil: "load" }); await ready(); await page.waitForTimeout(3500); await page.evaluate(() => window.scrollTo({ top: 2400, behavior: "instant" })); await page.waitForTimeout(900);
        await page.evaluate(() => [...document.querySelectorAll('.ca-tile a[href^="/jewellery/"]')].find((a) => a.getBoundingClientRect().top > 80).click()); await page.waitForTimeout(3500); from = await mark(); await page.goBack(); await page.waitForTimeout(5000); }
      else { await page.goto(base + what, { waitUntil: "commit" }); await ready(); await page.waitForTimeout(5500); }
      const v = await page.evaluate(() => ({ l: window.__l, y: Math.round(scrollY), cards: document.querySelectorAll(".ca-all .ca-tile").length })); const l = v.l.filter(([s, d]) => s >= from - 20 && d >= 60).map(([s, d]) => [s - from, d]);
      (got[what] ??= []).push({ l, y: v.y, cards: v.cards });
    } catch (e) { console.log(what, "STOPPED", String(e).slice(0, 160)); } await close(); }
  for (const [what, a] of Object.entries(got)) { const worst = a.map((x) => Math.max(0, ...x.l.map(([, d]) => d))).sort((x, y) => x - y), sum = a.map((x) => x.l.reduce((s, [, d]) => s + d - 50, 0)).sort((x, y) => x - y); const m = a.length >> 1;
    console.log(`${what.padEnd(34)} longest ${worst[m]} ms, together ${sum[m]} ms | cards ${a[m].cards} at y ${a[m].y} | ${a[m].l.map(([s, d]) => `${d}@${s}`).join(" ")}`); }
  await browser.close(); })().catch((e) => { console.log("BROKE", e.message.slice(0, 300)); process.exit(1); });
