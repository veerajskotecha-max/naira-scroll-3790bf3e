/* node r8/widepart.cjs <out.jpg> <w>x<h> <handle> <port> <selector,selector,…>   sections one by one on a computer window */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process");
const [out, size, handle, port, list] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const p = await c.newPage(); const bad = []; p.on("pageerror", (e) => bad.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(700); const files = [];
  for (const q of list.split(",")) {
    await p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); scrollTo({ top: scrollY + r.top - 60, behavior: "instant" }); }, q); await p.waitForTimeout(1300);
    const f = `${out}.${files.length}.png`; await p.screenshot({ path: f, clip: { x: Math.max(0, w / 2 - 420), y: 0, width: 840, height: h } }); files.push(f);
  }
  await b.close(); execFileSync("python3", ["r7/grid.py", out, String(Math.min(4, files.length)), ...files], { stdio: "inherit" }); console.log(bad.length ? bad : "no errors");
})();
