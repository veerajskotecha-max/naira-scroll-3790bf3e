/* node firsts.cjs <out folder> <w> <h>   the first screen of every page, one picture each (join them with grid20.py) */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, w, h, port = 4811] = process.argv.slice(2);
const P = JSON.parse(fs.readFileSync("app2/src/colour.json", "utf8"));
const L = (Array.isArray(P) ? P : P.pieces).filter((p) => p.jewel).map((p) => p.handle);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const half = Math.ceil(L.length / 2);
  await Promise.all(
    [L.slice(0, half), L.slice(half)].map(async (list, k) => {
      const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const p = await c.newPage();
      for (const [i, n] of list.entries()) {
        await p.goto("about:blank");
        await p.goto(`http://127.0.0.1:${port}/#${n}`);
        await p.waitForSelector(".cl-stage[data-awake]");
        await p.waitForTimeout(2300);
        await p.screenshot({ path: `${out}/${String(k * half + i).padStart(2, "0")}.png` });
      }
    }),
  );
  await b.close();
  console.log(L.length, "pages");
})();
