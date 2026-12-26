/* node r7/dragspeed.cjs [port] [handle] [slower]  —  how long the page works for each picture while a thumb draws along the bracelet, and while the light first passes. The drawing on the graphics chip is not in it: this computer has none. */
const { chromium } = require("playwright");
const [port = "4813", handle = "navy-baguette-bracelet", slower = "4"] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: process.env.NOGL ? ["--disable-gpu", "--disable-webgl", "--disable-3d-apis"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await c.addInitScript(() => {
    const r = window.requestAnimationFrame.bind(window);
    let [last, now] = [0, 0];
    window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { now += last ? Math.min(t - last, 16.7) : 0; last = t; } f(now); });
  });
  const p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  const trace = async (what) => {
    const got = [];
    const keep = ({ value }) => got.push(...value);
    cdp.on("Tracing.dataCollected", keep);
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] } });
    await what();
    const end = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    await end;
    cdp.off("Tracing.dataCollected", keep);
    /* All tasks of the page's own thread, by picture. */
    const main = got.find((e) => e.name === "FireAnimationFrame");
    if (!main) return console.log("nothing drawn");
    const own = got.filter((e) => e.pid === main.pid && e.tid === main.tid && e.ph === "X");
    const tops = own.filter((e) => /RunTask$/.test(e.name)).sort((a, b) => a.ts - b.ts);
    const beats = own.filter((e) => e.name === "FireAnimationFrame").map((e) => e.ts).sort((a, b) => a - b).filter((t, i, all) => !i || t - all[i - 1] > 3000);
    const cost = beats.map((t, i) => tops.filter((e) => e.ts + e.dur > t && e.ts < (beats[i + 1] ?? t + 1e5)).reduce((n, e) => n + e.dur, 0) / 1000).sort((a, b) => a - b);
    const kinds = {};
    own.filter((e) => ["FunctionCall", "FireAnimationFrame", "UpdateLayoutTree", "Layout", "PrePaint", "Paint", "Layerize", "Commit", "Decode Image", "EventDispatch", "MajorGC", "MinorGC"].includes(e.name)).forEach((e) => (kinds[e.name] = (kinds[e.name] ?? 0) + e.dur / 1000));
    const at = (q) => cost[Math.min(cost.length - 1, Math.floor(cost.length * q))].toFixed(1);
    return `${beats.length} pictures, work for each: middle ${at(0.5)} ms, nine in ten under ${at(0.9)}, longest ${at(1)} | ` + Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => `${k} ${(v / beats.length).toFixed(1)}`).join(", ");
  };
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +slower });
  if (!process.env.NOGL) {
    await p.waitForSelector(".cl-coat[data-next]", { state: "attached", timeout: 60000 });
    console.log("the light passes:", await trace(() => p.waitForTimeout(3000)));
    await p.waitForSelector(".cl-coat[data-next]", { state: "detached", timeout: 90000 });
  }
  await p.waitForTimeout(6000);
  const stroke = async () => {
    const send = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: 390 }] });
    await send("touchStart", 340);
    for (let i = 1; i <= 60; i++) { await send("touchMove", 340 - i * 5); await p.waitForTimeout(12); }
    await send("touchEnd");
    await p.waitForTimeout(700);
  };
  console.log("a stroke:        ", await trace(stroke));
  await p.waitForTimeout(6000);
  console.log("the next stroke: ", await trace(stroke));
  console.log(await p.evaluate(() => document.querySelector("h1").textContent));
  await b.close();
})();
