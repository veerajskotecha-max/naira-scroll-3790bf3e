/* node r7/lower.cjs <out.jpg> <w>x<h> <handle> [port] [scale]   all of the page below the strips, one screen after another, side by side */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813", scale = "1.5"] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +scale, isMobile: true, hasTouch: true });
  const p = await c.newPage(); const bad = []; p.on("pageerror", (e) => bad.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(900);
  const [from, to] = await p.evaluate(() => { const s = document.querySelector(".cl-scene"); return [s.offsetTop + s.offsetHeight - innerHeight * 0.12, document.documentElement.scrollHeight - innerHeight]; });
  const files = []; let y = from, i = 0;
  while (true) { await p.evaluate((t) => scrollTo({ top: t, behavior: "instant" }), Math.min(y, to)); await p.waitForTimeout(1500); const f = `${out}.${String(i++).padStart(2, "0")}.png`; await p.screenshot({ path: f }); files.push(f); if (y >= to || i > 11) break; y += h * 0.86; }
  await b.close(); execFileSync("python3", ["r7/grid.py", out, String(files.length), ...files], { stdio: "inherit" }); console.log(Math.round(from), Math.round(to), bad.length ? bad : "no errors");
})();
