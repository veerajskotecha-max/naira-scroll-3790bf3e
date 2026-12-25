/* node act.cjs <out> [w h] [handle] [scenes]   frames of what happens after a touch, from the browser's own screen recording */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [out, w = 390, h = 844, handle = "navy-baguette-bracelet", scenes = "stone,pick,add,bag,menu"] = process.argv.slice(2);
const [W, H] = [+w, +h];
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/net::ERR|Failed to load/.test(m.text()) && errors.push(m.text().slice(0, 200)));
  const cdp = await c.newCDPSession(p);
  let frames = [];
  cdp.on("Page.screencastFrame", (f) => { frames.push([f.metadata.timestamp * 1000, f.data]); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
  await p.goto(`${process.env.URL || "http://127.0.0.1:4811/"}#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(2600);
  const rec = async (name, act, times) => {
    frames = [];
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 82, everyNthFrame: 1 });
    await p.waitForTimeout(120);
    const t0 = await p.evaluate(() => Date.now());
    await act();
    await p.waitForTimeout(times[times.length - 1] + 150);
    await cdp.send("Page.stopScreencast");
    const files = times.map((t, i) => {
      const f = frames.filter(([s]) => s <= t0 + t + 8).pop() || frames[0];
      const n = `${out}-${name}-${i}.jpg`;
      fs.writeFileSync(n, Buffer.from(f[1], "base64"));
      return n;
    });
    execFileSync("python3", ["-c", `
import sys
from PIL import Image
a=[Image.open(x).convert('RGB') for x in sys.argv[2:]]; w,h=a[0].size
o=Image.new('RGB',(len(a)*(w+8)-8,h),(255,255,255)); [o.paste(x,(i*(w+8),0)) for i,x in enumerate(a)]; o.save(sys.argv[1],quality=88)
`, `${out}-${name}.jpg`, ...files]);
    files.forEach((f) => fs.unlinkSync(f));
    console.log(name, frames.length, "frames");
  };
  const S = scenes.split(",");
  const has = (n) => S.includes(n);
  if (has("light")) await rec("light", () => p.reload({ waitUntil: "commit" }), [250, 500, 800, 1100, 1400, 1700, 2200]);
  if (has("stone")) await rec("stone", () => p.tap(".cl-stone:nth-child(3)"), [30, 120, 220, 340, 480, 640, 900]);
  const look = async () => { await p.evaluate(() => window.scrollTo(0, 1.95 * innerHeight)); await p.waitForTimeout(900); };
  if (has("pick") || has("add")) {
    await look();
    const spots = await p.evaluate(() => [...document.querySelectorAll(".cl-slot:not([data-own])")].map((s) => { const r = s.getBoundingClientRect(); return [r.x + r.width * 0.4, r.y + r.height * 0.4]; }));
    await rec("pick", () => p.touchscreen.tap(...spots[0]), [40, 180, 330, 520, 760, 1100]);
    await rec("pick2", () => p.touchscreen.tap(...spots[1]), [40, 180, 330, 520, 760, 1100]);
  }
  if (has("add")) await rec("add", () => p.tap(".cl-buy"), [40, 120, 210, 320, 460, 640, 1300]);
  if (has("photo")) {
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(700);
    await rec("photo", () => p.touchscreen.tap(W * 0.6, H * 0.45), [40, 160, 280, 420, 700]);
    await rec("near", () => p.touchscreen.tap(W * 0.35, H * 0.5), [40, 120, 220, 500]);
    await p.screenshot({ path: `${out}-near.png` });
    await p.touchscreen.tap(W * 0.35, H * 0.5); await p.waitForTimeout(600);
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}-photo2.png` });
    await p.tap(".cl-view .cl-x"); await p.waitForTimeout(700);
    console.log("viewer gone:", !(await p.$(".cl-view")), "address:", await p.evaluate(() => location.hash));
    await p.evaluate(() => { const r = document.querySelector(".cl-row").getBoundingClientRect(); scrollTo(0, scrollY + r.top - 260); }); await p.waitForTimeout(1400);
    await p.screenshot({ path: `${out}-row.png` });
  }
  if (has("bag")) {
    if (!(await p.$(".cl-bag"))) { await p.tap(".cl-buy"); await p.waitForTimeout(1200); }
    await p.screenshot({ path: `${out}-bag.png` });
    await p.evaluate(() => { const s = document.querySelector(".cl-bag__scroll"); s.scrollTo(0, 9999); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}-bag2.png` });
    await p.tap(".cl-bag .cl-x"); await p.waitForTimeout(700);
  }
  if (has("menu")) {
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(700);
    await p.tap(".cl-head__btn"); await p.waitForTimeout(1300);
    await p.screenshot({ path: `${out}-menu.png` });
    await p.evaluate(() => document.querySelector(".trial-list").scrollTo(0, 9999)); await p.waitForTimeout(700);
    await p.screenshot({ path: `${out}-menu2.png` });
  }
  await b.close();
  console.log(errors.length ? errors.join("\n") : "no errors");
})();
