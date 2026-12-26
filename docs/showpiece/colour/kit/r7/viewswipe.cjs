/* node r7/viewswipe.cjs [port] [handle]   swipes between the full-screen photographs, both ways and at several speeds, before and after one was seen near */
const { chromium } = require("playwright");
const [port = "4813", handle = "navy-baguette-bracelet"] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage(); p.on("pageerror", (e) => console.log("ERROR", e.message.slice(0, 200)));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(2300);
  const cdp = await c.newCDPSession(p);
  await p.touchscreen.tap(230, 380); await p.waitForTimeout(1000);
  const say = () => p.evaluate(() => [document.querySelector(".cl-view__at")?.innerText.replace(/\s+/g, " ").trim(), Math.round(document.querySelector(".cl-view ul")?.scrollLeft ?? -1)].join(" @"));
  const pull = async (dx, dy, n, ms) => {
    const t0 = Date.now();
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: 400 }] });
    for (let k = 1; k <= n; k++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200 + (dx * k) / n, y: 400 + (dy * k) / n }] }); await p.waitForTimeout(ms); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const took = Date.now() - t0, end = await say(); await p.waitForTimeout(1000); return `${took} ms, at the lift ${end}`;
  };
  const tryit = async (what, ...a) => { const was = await say(); const how = await pull(...a); console.log(what.padEnd(34), was, "->", await say(), " ", how); };
  await tryit("left, quick", -190, 3, 14, 12); await tryit("right, quick", 190, 3, 14, 12); await tryit("right, quick", 190, 3, 14, 12); await tryit("left, quick", -190, 3, 14, 12);
  await tryit("left, a flick", -90, 3, 5, 12); await tryit("right, a flick", 90, 3, 5, 12);
  await tryit("left, slow and far", -240, 3, 24, 20); await tryit("right, slow and far", 240, 3, 24, 20);
  await p.touchscreen.tap(200, 420); await p.waitForTimeout(800); await pull(-110, 4, 14, 12); await p.touchscreen.tap(200, 420); await p.waitForTimeout(800);
  await tryit("after near: right, quick", 190, 3, 14, 12); await tryit("after near: left, quick", -190, 3, 14, 12);
  await b.close();
})();
