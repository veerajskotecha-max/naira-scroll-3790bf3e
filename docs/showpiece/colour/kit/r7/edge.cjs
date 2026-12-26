/* node r7/edge.cjs <w>x<h> <handle> [dpr] [port]   which boxes end near the place where the strips give way to the stones */
const { chromium } = require("playwright");
const [size, handle, dpr = "1.5", port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +dpr, isMobile: true, hasTouch: true })).newPage();
  await p.goto(`http://127.0.0.1:${port}/#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(900);
  await p.evaluate(() => {
    const r = (document.querySelector(".cl-count") || document.querySelector(".cl-story")).getBoundingClientRect();
    scrollTo({ top: r.top + scrollY - Math.max(0, (innerHeight - 76 - r.height) / 2), behavior: "instant" });
  });
  await p.waitForTimeout(1500);
  console.log(await p.evaluate(() => {
    const out = [];
    const story = document.querySelector(".cl-story").getBoundingClientRect();
    out.push(`story top ${story.top.toFixed(2)}`);
    for (const e of document.querySelectorAll(".cl-stage, .cl-stage *, .cl-story > *")) {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      for (const s of ["top", "bottom"]) if (Math.abs(r[s] - (story.top - 76)) < 3) out.push(`${s} ${r[s].toFixed(2)}  ${e.tagName.toLowerCase()}.${(e.getAttribute("class") || "").slice(0, 40)}  z ${getComputedStyle(e).zIndex} op ${getComputedStyle(e).opacity} ${getComputedStyle(e).visibility}`);
    }
    return out.slice(0, 60).join("\n");
  }));
  await p.screenshot({ path: "r7/ck/edge.png" });
  await b.close();
})();
