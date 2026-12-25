/* run.cjs <out> <w> <h> <slow> [port]: the whole film under a thumb, on a slowed-down phone. Records it and reports what each frame costs the main thread. */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, w, h, slow = "4", port = "4811"] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: process.env.PLAIN ? [] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 300)));
  const cdp = await c.newCDPSession(p);
  await p.goto(`http://127.0.0.1:${port}/${process.env.HASH || ""}`, { waitUntil: "load" });
  await p.waitForTimeout(3800);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +slow });
  const events = [];
  cdp.on("Tracing.dataCollected", (d) => events.push(...d.value));
  const shots = [];
  cdp.on("Page.screencastFrame", (f) => { shots.push({ y: f.metadata.scrollOffsetY, data: f.data }); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
  if (process.env.FILM) await cdp.send("Page.startScreencast", { format: "jpeg", quality: 70, everyNthFrame: 1 });
  await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline", transferMode: "ReportEvents" });
  await p.evaluate(() => {
    window.__f = [];
    let last = performance.now();
    const t = (n) => (window.__f.push(n - last), (last = n), requestAnimationFrame(t));
    requestAnimationFrame(t);
  });
  const legs = [];
  for (let i = 0; i < 5; i++) {
    const a = await p.evaluate(() => window.__f.length);
    /* A thumb: down, a steady pull of half a screen, a rest, up. */
    const y0 = Math.round(+h * 0.78);
    const far = +h * 0.5;
    const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === null ? [] : [{ x: 200, y }] });
    await touch("touchStart", y0);
    for (let k = 1; k <= 34; k++) {
      await touch("touchMove", y0 - (far * k) / 34);
      await p.waitForTimeout(12);
    }
    await p.waitForTimeout(120);
    await touch("touchEnd", null);
    await p.waitForTimeout(260);
    legs.push([a, await p.evaluate(() => window.__f.length), await p.evaluate(() => (scrollY / innerHeight).toFixed(2))]);
  }
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end");
  await done;
  const f = await p.evaluate(() => window.__f);
  legs.forEach(([a, z, at]) => {
    const s = f.slice(a, z).sort((x, y) => x - y);
    console.log(`to ${at}: ${s.length} frames, middle ${s[s.length >> 1].toFixed(0)} ms, slowest tenth ${s[Math.floor(s.length * 0.9)].toFixed(0)} ms`);
  });
  const cost = {};
  for (const e of events) if (e.ph === "X" && ["FunctionCall", "UpdateLayoutTree", "Layout", "PrePaint", "Paint", "Layerize", "Commit", "RasterTask", "Decode Image", "ImageDecodeTask"].includes(e.name)) (cost[e.name] ??= []).push(e.dur / 1000);
  const n = f.length;
  console.log(Object.entries(cost).map(([k, v]) => `${k} ${(v.reduce((x, y) => x + y, 0) / n).toFixed(2)} ms a frame (most ${Math.max(...v).toFixed(0)}, ${v.length} times)`).join("\n"), "\nframes", n);
  shots.forEach((f, i) => fs.writeFileSync(`${out}/${String(i).padStart(4, "0")}-${(f.y / +h).toFixed(3)}.jpg`, Buffer.from(f.data, "base64")));
  if (shots.length) console.log(shots.length, "pictures");
  await b.close();
})();
