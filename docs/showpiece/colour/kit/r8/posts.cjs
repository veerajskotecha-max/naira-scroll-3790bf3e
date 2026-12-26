/* node r8/posts.cjs <out.jpg> <w>x<h> <post|keep|said|know> <handles|all|kinds> [port] [scale] [columns]   one section of many pages, standing where it is read, the head and the price bar as they are */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process"); const fs = require("fs");
const [out, size, which, list, port = "4813", scale = "1", cols = "7"] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
const P = JSON.parse(fs.readFileSync("app2/src/colour.json", "utf8")).filter((p) => p.jewel); const some = /^(rouge|amethyst|noir|crystal)-|-silver$/;
const hs = list === "all" ? P.map((p) => p.handle) : list === "kinds" ? P.map((p) => p.handle).filter((x) => !some.test(x)) : list.split(",");
(async () => {
  const b = await chromium.launch(); const files = [], bad = [];
  const one = async (i) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +scale, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.on("pageerror", (e) => bad.push(hs[i] + " " + e.message));
    await p.goto(`http://127.0.0.1:${port}/#${hs[i]}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(500);
    /* the section in the middle between the head and the price bar, or from its top if it is taller */
    const tall = await p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(), room = innerHeight - 76 - 56; scrollTo({ top: scrollY + r.top - 56 - Math.max(0, (room - r.height) / 2), behavior: "instant" }); return r.height; }, `.cl-${which}`);
    await p.waitForTimeout(700);
    if (tall > h - 132 && (which === "keep" || which === "said")) await p.evaluate((d) => scrollBy({ top: d, behavior: "instant" }), Math.min(tall - (h - 132), 90));
    await p.waitForTimeout(1100); const f = `${out}.${String(i).padStart(2, "0")}.png`; await p.screenshot({ path: f }); files[i] = f; await c.close();
  };
  for (let i = 0; i < hs.length; i += 3) await Promise.all([i, i + 1, i + 2].filter((k) => k < hs.length).map(one));
  await b.close(); execFileSync("python3", ["r7/grid.py", out, cols, ...files], { stdio: "inherit" }); console.log(bad.length ? bad : "no errors");
})();
