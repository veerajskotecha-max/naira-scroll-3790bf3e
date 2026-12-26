const { chromium } = require("playwright");
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }); const p = await c.newPage(); p.setDefaultTimeout(5000);
  await p.goto("http://127.0.0.1:4820/", { waitUntil: "load" }); await p.waitForTimeout(800);
  await p.getByRole("button", { name: "Add to bag: Cushion Halo Ring" }).first().click(); await p.waitForTimeout(900); await p.screenshot({ path: "s/g/q3.png" });
  console.log(await p.evaluate(() => [...document.querySelectorAll("[role=dialog]")].map((d) => d.getAttribute("aria-label") + " " + d.getBoundingClientRect().width).join(" | ")));
  // how far the page jumps while it is scrolled through
  await p.goto("about:blank"); await p.goto("http://127.0.0.1:4820/", { waitUntil: "load" }); console.log("moved", await p.evaluate(async () => { let n = 0; const w = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => { n += e.value; w.push(e.value.toFixed(3) + " " + (e.sources[0]?.node?.className || e.sources[0]?.node?.tagName)); })).observe({ type: "layout-shift", buffered: true }); for (let y = 0; y < 9000; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } return n.toFixed(3) + " " + w.slice(0, 5).join(" ; "); })); await b.close(); })();
