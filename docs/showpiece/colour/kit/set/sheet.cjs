/* node set/sheet.cjs <out.jpg> <columns> <scale> "<query>" : a picture of the test sheet */
const { chromium } = require("playwright");
(async () => {
  const [out, cols, k, query] = process.argv.slice(2);
  const q = new URLSearchParams(query); const w = +(q.get("w") ?? 390);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: (w + 8) * +cols, height: 900 }, deviceScaleFactor: +k });
  const bad = []; p.on("pageerror", (e) => bad.push(e.message)); p.on("requestfailed", (r) => bad.push(r.url())); p.on("response", (r) => r.status() >= 400 && bad.push(r.status() + " " + r.url()));
  await p.goto("http://127.0.0.1:4820/set.html?" + query, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll(".b").length && [...document.images].every((i) => i.complete), null, { timeout: 60000 });
  await p.waitForTimeout(300);
  console.log((await p.evaluate(() => [...document.querySelectorAll(".b i")].map((i) => i.textContent))).join("\n"));
  await p.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 88 });
  if (bad.length) console.log("BAD", [...new Set(bad)].slice(0, 6));
  await b.close();
})();
