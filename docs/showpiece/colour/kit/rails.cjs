/* node rails.cjs <out.jpg> <w> <h> <handle> [picked]   every piece the strips of a page offer, one step of the swipe after another */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, w, h, handle, picked] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  await p.goto((process.env.URL || "http://127.0.0.1:4811/") + "#" + handle);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo({ top: 1.66 * innerHeight, behavior: "instant" }));
  await p.waitForTimeout(1500);
  const shots = [];
  const many = await p.evaluate(() => Math.max(...[...document.querySelectorAll(".cl-rail")].map((r) => r.children.length)));
  for (let i = 0; i < Math.min(many, 7); i++) {
    await p.evaluate((k) => document.querySelectorAll(".cl-rail").forEach((r) => r.scrollTo({ left: k * r.children[0].offsetWidth, behavior: "instant" })), i);
    await p.waitForTimeout(1100);
    if (picked) {
      await p.evaluate(() => document.querySelectorAll(".cl-slot:not([data-own]) [data-now]:not([data-on]) .cl-take").forEach((e) => e.click()));
      await p.waitForTimeout(1100);
    }
    const f = out.replace(/\.jpg$/, "-" + i + ".png");
    await p.screenshot({ path: f });
    shots.push(f);
  }
  await b.close();
  execFileSync("python3", ["sheet.py", out, "7", "0.7", ...shots], { stdio: "inherit" });
})();
