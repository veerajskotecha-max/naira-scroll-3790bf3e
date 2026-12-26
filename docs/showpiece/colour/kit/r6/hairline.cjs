/* node r6/hairline.cjs <outdir> <w>x<h> <dpr> [port] : the first screen of every page as a plain picture without any light, to look for a hairline where the front half of a jewel meets its back half */
const { chromium } = require("playwright");
const fs = require("fs");
const d = require("../app2/src/colour.json");
const [out, size, dpr, port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const main = async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +dpr, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  for (const it of d.filter((x) => x.jewel)) {
    await p.goto("about:blank");
    await p.goto(`http://127.0.0.1:${port}/#${it.handle}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(1500);
    const at = await p.evaluate(() => {
      const near = [...document.querySelectorAll(".cl-jewel:not([data-far]):not([data-set])")].pop();
      const far = [...document.querySelectorAll(".cl-jewel[data-far]")].pop();
      const r = near.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, near: near.style.clipPath.slice(0, 400), far: far ? far.style.clipPath.slice(0, 400) : null };
    });
    fs.writeFileSync(`${out}/${it.key}.json`, JSON.stringify(at));
    await p.screenshot({ path: `${out}/${it.key}.png` });
  }
  await b.close();
  console.log("done", out);
};
main();
