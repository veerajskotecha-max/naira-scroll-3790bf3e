/* node r7/touch.cjs <w>x<h> [port] [least]   in every label of every strip on all pages: how far the name and the price line stay from "adds" */
const { chromium } = require("playwright");
const fs = require("fs");
const [size = "360x640", port = "4813", least = "7"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const pages = JSON.parse(fs.readFileSync("app2/src/colour.json", "utf8")).filter((p) => p.jewel).map((p) => p.handle);
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
  let seen = 0;
  const bad = new Map();
  for (const handle of pages) {
    await p.goto("about:blank");
    await p.goto(`http://127.0.0.1:${port}/#${handle}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.evaluate(() => scrollTo({ top: innerHeight * 1.66, behavior: "instant" }));
    await p.waitForTimeout(500);
    for (const one of await p.evaluate(() => [...document.querySelectorAll(".cl-slide__label")].map((l) => {
      const adds = l.querySelector(".cl-take");
      if (!adds) return null;
      const range = document.createRange();
      const ink = (n) => (range.selectNodeContents(n), range.getClientRects());
      const lines = [adds.getBoundingClientRect()].filter((r) => r.width);
      const name = l.querySelector("b");
      const box = name.getBoundingClientRect();
      let gap = 999;
      for (const n of [...l.querySelectorAll("p *")].filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.data.trim()))) {
        const own = n.closest("small") && n.closest("small").getBoundingClientRect();
        for (const r of ink(n)) for (const x of lines) {
          if (!r.width || (own && r.top >= own.bottom - 4)) continue;
          if (Math.min(r.bottom, x.bottom) - Math.max(r.top, x.top) > 5) gap = Math.min(gap, x.left - r.right);
        }
      }
      return { name: name.textContent, gap, cut: name.scrollWidth - name.clientWidth, w: box.width };
    }))) {
      if (!one) continue;
      seen++;
      if (one.gap < +least || one.cut > 0) bad.set(one.name, `gap ${one.gap.toFixed(1)}  cut ${one.cut}  name ${one.w.toFixed(1)}  (${handle})`);
    }
  }
  console.log(size, seen, "labels,", bad.size, "names too near or cut");
  for (const [n, s] of bad) console.log("  ", n.padEnd(36), s);
  await b.close();
})();
