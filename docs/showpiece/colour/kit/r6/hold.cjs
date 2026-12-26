/* node r6/hold.cjs <out.jpg> [port] [handle] : a thumb held still on the jewel. Which events come, does the light stay, and does letting go open anything? */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, port = "4813", handle = "rouge-baguette-bracelet"] = process.argv.slice(2);
const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  await c.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); let last = 0, now = 0; window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { now += Math.min(16.7, last ? t - last : 16.7); last = t; } f(now); }); });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 260)));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(4200);
  await p.evaluate(() => {
    window.seen = [];
    const t0 = performance.now();
    for (const n of ["pointerdown", "pointerup", "pointercancel", "pointerleave", "contextmenu", "click", "touchcancel", "dragstart", "selectstart"])
      document.querySelector(".cl-sheets").addEventListener(n, (e) => window.seen.push(`${n}@${Math.round(performance.now() - t0)}${e.defaultPrevented ? " stopped" : ""}`), false);
  });
  const cdp = await c.newCDPSession(p);
  const shots = [];
  const shot = async () => { const f = out.replace(/\.jpg$/, `-${shots.length}.png`); await p.screenshot({ path: f }); shots.push(f); };
  const press = async (ms, wiggle) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 176, y: 354 }] });
    if (wiggle) { await p.waitForTimeout(30); await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 176 + wiggle, y: 354 }] }); }
    await p.waitForTimeout(ms);
    await shot();
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const s = window.seen.splice(0); return [s.join(" "), !!document.querySelector(".cl-view")]; });
    console.log(`${ms} ms, ${wiggle} px:`, r[0], r[1] ? "| THE PHOTOS OPENED" : "| nothing opened");
    if (r[1]) { await p.goBack(); await p.waitForTimeout(700); }
  };
  await press(120, 0);
  await press(420, 0);
  await press(900, 0);
  await press(1600, 0);
  await press(900, 6);
  await press(300, 24);
  await b.close();
  execFileSync("python3", ["-c", `
import sys;sys.path.insert(0,'py')
from PIL import Image
f=sys.argv[2:];i=[Image.open(x).convert('RGB').crop((0,150,585,900)) for x in f]
s=Image.new('RGB',(sum(x.width+8 for x in i),i[0].height),(255,0,255));q=0
for x in i: s.paste(x,(q,0));q+=x.width+8
s=s.resize((s.width//2,s.height//2),Image.LANCZOS);s.save(sys.argv[1],quality=88);print(s.size)
`, out, ...shots]);
};
main().catch((e) => { console.log("FAILED", e.message.slice(0, 400)); process.exit(1); });
