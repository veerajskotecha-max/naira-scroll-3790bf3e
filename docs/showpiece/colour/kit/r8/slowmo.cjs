/* node r8/slowmo.cjs <out.jpg> <w>x<h> <handle> <taps before the one watched> <ms,ms,…> [port] [times slower] [cols]   what a tap on "+ price" does, in true slow motion: timers, frames and animations all run slower */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process");
const [out, size, handle, before, list, port = "4813", k = "8", cols = "8"] = process.argv.slice(2); const [w, h] = size.split("x").map(Number); const K = +k;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await c.addInitScript(() => {
    const st = window.setTimeout.bind(window), raf = window.requestAnimationFrame.bind(window), pn = performance.now.bind(performance);
    let k = 1, r0 = 0, v0 = 0; const now = (t) => v0 + (t - r0) / k;
    window.__slow = (n) => { const t = pn(); v0 = now(t); r0 = t; k = n; };
    window.setTimeout = (f, ms = 0, ...a) => st(f, ms * k, ...a);
    window.requestAnimationFrame = (f) => raf((t) => f(now(t)));
    performance.now = () => now(pn());
  });
  const p = await c.newPage(); const bad = []; p.on("pageerror", (e) => bad.push(e.message)); const cdp = await c.newCDPSession(p); await cdp.send("Animation.enable");
  await p.goto(`http://127.0.0.1:${port}/#${handle}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(700);
  for (let i = 1; i <= 8; i++) { await p.evaluate((s) => scrollTo(0, s * innerHeight), (1.66 * i) / 8); await p.waitForTimeout(150); } await p.waitForTimeout(1200);
  const take = () => p.evaluate(() => { const e = [...document.querySelectorAll(".cl-slot:not([data-own]) .cl-slide[data-now]:not([data-on]) .cl-take")].find((x) => { const r = x.getBoundingClientRect(); return r.width && r.left >= 0 && r.right <= innerWidth && getComputedStyle(x).visibility === "visible" && x.textContent.includes("₹"); }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  for (let i = 0; i < +before; i++) { await p.touchscreen.tap(...(await take())); await p.waitForTimeout(1500); }
  const at = await take(); await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / K }); await p.evaluate((n) => window.__slow(n), K);
  await p.touchscreen.tap(...at); const t0 = Date.now(); const files = [], real = [];
  for (const ms of list.split(",").map(Number)) { await new Promise((r) => setTimeout(r, Math.max(0, ms * K - (Date.now() - t0)))); const s = Math.round((Date.now() - t0) / K); const f = `${out}.${String(files.length).padStart(2, "0")}.png`; await p.screenshot({ path: f }); files.push(f); real.push(s); }
  await b.close(); execFileSync("python3", ["r7/grid.py", out, cols, ...files], { stdio: "inherit" }); console.log(bad.length ? bad : "no errors", "at", real.join(" "));
})();
