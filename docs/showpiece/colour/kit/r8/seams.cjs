/* node r8/seams.cjs <out.jpg> <w>x<h> <handle,…> [port] [how far up, of the screen] : the place where the strips end and the rest of the page begins, on several pages; prints the largest step in colour down the left edge there */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process");
const [out, size, list, port = "4813", back = "0.45"] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch(); const files = [];
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }); const p = await c.newPage(); const bad = []; p.on("pageerror", (e) => bad.push(e.message));
  for (const n of list.split(",")) {
    await p.goto("about:blank"); await p.goto(`http://127.0.0.1:${port}/#${n}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(900);
    await p.evaluate((k) => { const y = document.querySelector(".cl-story").getBoundingClientRect().top + scrollY; scrollTo({ top: y - innerHeight * k, behavior: "instant" }); }, +back); await p.waitForTimeout(900);
    const f = `${out}.${n}.png`; files.push(f); await p.screenshot({ path: f });
    const top = await p.evaluate(() => document.querySelector(".cl-story").getBoundingClientRect().top); console.log(n, "story at", Math.round(top * 1.5));
  }
  await b.close(); console.log(bad.length ? bad : "no errors");
  execFileSync("python3", ["r7/grid.py", out, "8", ...files], { stdio: "inherit" });
})();
