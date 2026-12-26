/* node bags.cjs <out.jpg> <w> <h> <handle>...   the bag with one piece, two and three, for some pieces */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, w, h, ...L] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const shots = [];
  const errors = [];
  const q = L.map((n, i) => [n, i]);
  const work = async () => {
    const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    while (q.length) {
      const [n, i] = q.shift();
      await p.goto("about:blank");
      await p.goto(`${process.env.URL || "http://127.0.0.1:4811/"}#${n}`);
      await p.waitForSelector(".cl-stage[data-awake]");
      await p.waitForTimeout(700);
      await p.tap(".cl-buy");
      for (const k of [1, 2, 3]) {
        await p.waitForTimeout(1500);
        await p.evaluate(() => document.querySelector(".cl-bag__scroll").scrollTo(0, 0));
        await p.waitForTimeout(150);
        const f = out.replace(/\.jpg$/, `-${String(i).padStart(2, "0")}-${k}.png`);
        await p.screenshot({ path: f });
        shots.push(f);
        if (k < 3) await (await p.$(".cl-ideas li button")).tap();
      }
    }
  };
  await Promise.all([work(), work(), work()]);
  await b.close();
  shots.sort();
  execFileSync("python3", ["sheet.py", out, "6", "0.8", ...shots], { stdio: "inherit" });
  console.log(errors.length ? errors.join("\n") : "no errors");
})();
