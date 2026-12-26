// node r7/lines.cjs <w>x<h> [port]   Every label of every strip on all twenty pages: does its price line stay on one line, is any word cut?
const { chromium } = require("playwright"); const fs = require("fs");
const [size = "360x640", port = "4813"] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
const all = JSON.parse(fs.readFileSync("app2/src/colour.json")).filter((p) => p.jewel).map((p) => p.handle);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { try { sessionStorage.setItem("seen", "1"); } catch {} });
  let bad = 0, seen = 0; const page = await c.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e).slice(0, 120)));
  for (const k of all) {
    await page.goto(`http://127.0.0.1:${port}/#${k}`); await page.reload(); await page.waitForSelector(".cl-tri", { state: "attached" }); await page.waitForTimeout(500);
    const r = await page.evaluate(() => { document.fonts.ready; const out = []; let n = 0;
      for (const s of document.querySelectorAll(".cl-tri .cl-slide")) { const p = s.querySelector(".cl-slide__label p"); if (!p) continue; n++; const line = p.querySelector(":scope > span:last-child"); const name = p.querySelector("b"); const H = line.getBoundingClientRect().height; const kids = [...line.querySelectorAll("*")].map((e) => e.getBoundingClientRect()).filter((r) => r.width); const low = Math.max(...kids.map((r) => r.bottom)), high = Math.min(...kids.map((r) => r.top)); if (H > 21) out.push([name.textContent, line.textContent.replace(/0123456789/g, ""), Math.round(H)]); if (name.scrollWidth > name.clientWidth + 1) out.push([name.textContent, "name cut"]); }
      return [n, out]; });
    seen += r[0]; for (const o of r[1]) { bad++; console.log(k, JSON.stringify(o)); }
  }
  console.log(size, "labels", seen, "bad", bad, "errors", errs.length, errs[0] ?? ""); await b.close();
})();
