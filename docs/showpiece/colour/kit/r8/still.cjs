/* node r8/still.cjs <out.jpg> <w>x<h> <handle> [port] [calm]   the lower page at once on any width, also with "reduce motion": every section photographed where it is read */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813", calm] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 700, hasTouch: w < 700, reducedMotion: calm ? "reduce" : "no-preference" }); const p = await c.newPage(); const bad = []; p.on("pageerror", (e) => bad.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(700); const files = [];
  for (const q of [".cl-real", ".cl-post", ".cl-said", ".cl-keep", ".cl-know"]) {
    await p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); scrollTo({ top: scrollY + r.top - 60, behavior: "instant" }); }, q); await p.waitForTimeout(1300);
    const f = `${out}.${files.length}.png`; await p.screenshot({ path: f }); files.push(f);
    console.log(q, await p.evaluate((q) => { const s = document.querySelector(q); const r = s.getBoundingClientRect(); return [...s.querySelectorAll(".cl-post__word,.cl-keep__up,.cl-keep__down")].map((e) => e.className + " " + (e.style.transform || "still")).concat(`width ${Math.round(r.width)} at ${Math.round(r.left)}`).join(" | "); }, q));
  }
  await b.close(); execFileSync("python3", ["r7/grid.py", out, String(files.length), ...files], { stdio: "inherit" }); console.log(bad.length ? bad : "no errors");
})();
