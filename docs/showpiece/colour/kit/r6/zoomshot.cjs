/* node r6/zoomshot.cjs <out.jpg> <w>x<h> <handle> <x,y,w,h in css px> [dpr] [scroll in screens] [port]   one piece of a page, as sharp as a phone shows it */
const { chromium } = require("playwright");
const [out, size, h, box, dpr = 4, at = 0, port = 4813] = process.argv.slice(2);
(async () => {
  const [W, H] = size.split("x").map(Number); const [x, y, w, hh] = box.split(",").map(Number);
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +dpr, isMobile: true, hasTouch: true });
  const p = await c.newPage(); await p.goto(`http://127.0.0.1:${port}/#${h}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(2500);
  if (+at) { await p.evaluate((n) => scrollTo(0, n * innerHeight), +at); await p.waitForTimeout(900); }
  await p.screenshot({ path: out, type: "jpeg", quality: 92, clip: { x, y, width: w, height: hh } }); await b.close(); console.log("ok");
})();
