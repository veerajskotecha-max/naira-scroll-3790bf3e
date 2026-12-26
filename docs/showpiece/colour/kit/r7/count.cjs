/* node r7/count.cjs <out.jpg> <w>x<h> <handle> [port] [scale]   the stones being counted along the real bracelet, until the number rests */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813", scale = "1.5"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const main = async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +scale, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  await p.goto(`http://127.0.0.1:${port}/#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(900);
  await p.evaluate(() => {
    const r = document.querySelector(".cl-count").getBoundingClientRect();
    scrollTo({ top: r.top + scrollY - Math.max(0, (innerHeight - 76 - r.height) / 2), behavior: "instant" });
  });
  const t0 = Date.now();
  const files = [];
  for (const at of [250, 1100, 1900, 2700, 4600]) {
    await p.waitForTimeout(Math.max(0, at - (Date.now() - t0)));
    const f = `${out}.${files.length}.png`;
    await p.screenshot({ path: f });
    files.push(f);
  }
  await b.close();
  execFileSync("python3", ["r7/grid.py", out, "5", ...files], { stdio: "inherit" });
};
main();
