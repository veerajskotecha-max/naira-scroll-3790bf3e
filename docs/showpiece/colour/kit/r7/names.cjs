/* node r7/names.cjs <out.jpg> <w>x<h> <handle> [port] [scale] [step]   the names at the end of the page as they come up the screen, one picture every so many dots */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813", scale = "1.5", step = "110"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const main = async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +scale, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  await p.goto(`http://127.0.0.1:${port}/#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.evaluate(() => document.querySelectorAll(".cl-way img").forEach((i) => (i.loading = "eager")));
  await p.waitForTimeout(900);
  const y = await p.evaluate(() => document.querySelector(".cl-ways").getBoundingClientRect().top + scrollY - innerHeight + 200);
  const files = [];
  for (let i = 0; i < 8; i++) {
    await p.evaluate((t) => scrollTo({ top: t, behavior: "instant" }), y + i * +step);
    await p.waitForTimeout(700);
    const f = `${out}.${i}.png`;
    await p.screenshot({ path: f });
    files.push(f);
  }
  await b.close();
  execFileSync("python3", ["r7/grid.py", out, "8", ...files], { stdio: "inherit" });
};
main();
