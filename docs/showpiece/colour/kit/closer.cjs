/* node closer.cjs <out.jpg> <handle:x,y,w,h>...   parts of first screens at three dots a pixel, side by side */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, ...L] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const shots = [];
  const q = L.map((l, i) => [l, i]);
  const work = async () => {
    const p = await c.newPage();
    while (q.length) {
      const [l, i] = q.shift();
      const [n, r] = l.split(":");
      const [x, y, width, height] = r.split(",").map(Number);
      await p.goto("about:blank");
      await p.goto(`${process.env.URL || "http://127.0.0.1:4811/"}#${n}`);
      await p.waitForSelector(".cl-stage[data-awake]");
      await p.waitForTimeout(2600);
      const f = out.replace(/\.jpg$/, `-${i}.png`);
      await p.screenshot({ path: f, clip: { x, y, width, height } });
      shots[i] = f;
    }
  };
  await Promise.all([work(), work(), work()]);
  await b.close();
  execFileSync("python3", ["sheet.py", out, "3", "1", ...shots], { stdio: "inherit" });
})();
