/* node held.cjs <out.jpg> <w> <h> <handle>   the piece is in the bag, the bag is closed, back to the top: how soon is the first screen itself again? */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, w, h, handle] = process.argv.slice(2);
const GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
(async () => {
  const b = await chromium.launch({ args: process.env.PLAIN ? [] : GL });
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 300)));
  await p.goto("http://127.0.0.1:4811/#" + handle);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(1800);
  const end = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), end);
  await p.waitForTimeout(700);
  await p.locator(".cl-dock .cl-buy").tap();
  await p.waitForTimeout(1900);
  await p.locator(".cl-bag .cl-x").tap();
  await p.waitForTimeout(700);
  const t0 = Date.now();
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const shots = [];
  for (const ms of [0, 250, 600, 1200, 2400, 4000]) {
    await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    const real = Date.now() - t0;
    const s = await p.evaluate(() => {
      const q = (x) => document.querySelector(x);
      const o = (x) => (q(x) ? getComputedStyle(q(x)).opacity : null);
      return { y: scrollY, foot: o(".cl-foot"), word: o(".cl-word"), awake: q(".cl-stage")?.dataset.awake };
    });
    const f = out.replace(/\.jpg$/, "-" + ms + ".png");
    await p.screenshot({ path: f });
    shots.push(f);
    console.log(ms, "asked,", real, "ms after:", JSON.stringify(s));
  }
  await b.close();
  execFileSync("python3", ["sheet.py", out, "6", "0.6", ...shots], { stdio: "inherit" });
})();
