/* node r8/roll.cjs <out.jpg> <w>x<h> <post|keep|said> <handle> <from> <to> <steps> [port] [scale]   one section as it comes up the screen: its top stands at <from> … <to> screens. Prints how long a frame takes and what is out of place */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process");
const [out, size, which, handle, from, to, steps, port = "4813", scale = "1"] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +scale, isMobile: true, hasTouch: true }); const p = await c.newPage(); const bad = []; p.on("pageerror", (e) => bad.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(500);
  const files = [];
  for (let i = 0; i < +steps; i++) {
    const at = +from + ((+to - +from) * i) / (+steps - 1);
    await p.evaluate(([q, a]) => scrollTo({ top: scrollY + document.querySelector(q).getBoundingClientRect().top - innerHeight * a, behavior: "instant" }), [`.cl-${which}`, at]);
    await p.waitForTimeout(i ? 650 : 1200); const f = `${out}.${String(i).padStart(2, "0")}.png`; await p.screenshot({ path: f }); files.push(f);
  }
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await b.close(); execFileSync("python3", ["r7/grid.py", out, String(Math.min(8, files.length)), ...files], { stdio: "inherit" }); console.log(bad.length ? bad : "no errors", "sideways", wide);
})();
