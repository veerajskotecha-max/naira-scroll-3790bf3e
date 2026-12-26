/* node r6/swipes.cjs [port] : the photographs swiped again and again, straight after stepping back from near, quickly and slowly */
const { chromium } = require("playwright");
const port = process.argv[2] || "4813";
const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  await p.goto(`http://127.0.0.1:${port}/#navy-baguette-bracelet`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(1500);
  await p.touchscreen.tap(195, 380);
  await p.waitForSelector(".cl-view");
  await p.waitForTimeout(700);
  const cdp = await c.newCDPSession(p);
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
  const at = () => p.evaluate(() => document.querySelector(".cl-view__at").innerText.replace(/\s+/g, " ").trim().replace("Photograph ", ""));
  const swipe = async (dx, n, ms) => {
    await touch("touchStart", 200, 400);
    for (let k = 1; k <= n; k++) { await touch("touchMove", 200 + (dx * k) / n, 400); if (ms) await p.waitForTimeout(ms); }
    await touch("touchEnd");
    await p.waitForTimeout(900);
  };
  for (const [dx, n, ms, pause] of [[-150, 6, 0, 400], [150, 6, 0, 400], [-150, 6, 16, 400], [150, 6, 16, 400], [-150, 6, 16, 40], [150, 6, 16, 40], [-220, 14, 30, 400], [220, 14, 30, 400], [-90, 4, 10, 400], [90, 4, 10, 400]]) {
    /* nearer and back again first */
    await p.touchscreen.tap(195, 400); await p.waitForTimeout(600);
    await p.touchscreen.tap(195, 400); await p.waitForTimeout(pause);
    const was = await at();
    await swipe(dx, n, ms);
    console.log(`${dx} px in ${n} steps of ${ms} ms, ${pause} ms after stepping back:`, was, "->", await at());
  }
  await b.close();
};
main().catch((e) => { console.log("FAILED", e.message.slice(0, 300)); process.exit(1); });
