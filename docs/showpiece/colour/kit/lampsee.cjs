/* node lampsee.cjs <out> <w> <h> <handle,…> <x:y,x:y,…>   the first screen without the lamp, then with a thumb held at each place (parts of the screen), side by side; one row a piece */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, w, h, handles, at] = process.argv.slice(2);
const [W, H] = [+w, +h];
const P = handles.split(","), S = at.split(",").map((a) => a.split(":").map(Number));
const K = +process.env.K || 1;
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: K, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); let last = 0, now = 0; window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { now += Math.min(16.7, last ? t - last : 16.7); last = t; } f(now); }); });
  const shots = [], errors = [];
  const run = async (n) => {
    const p = await c.newPage();
    p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
    p.on("console", (m) => m.type() === "error" && !/net::ERR|Failed to load/.test(m.text()) && errors.push(`${n}: ${m.text().slice(0, 200)}`));
    await p.goto(`${process.env.URL || "http://127.0.0.1:4813/"}#${n}`, { waitUntil: "load" });
    await p.waitForSelector(".cl-stage[data-awake]", { timeout: 8000 }).catch(() => errors.push(`${n}: did not wake`));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(6500);
    const cdp = await c.newCDPSession(p);
    const shot = async (i) => { const f = `${out}-${P.indexOf(n)}-${i}.png`; await p.screenshot({ path: f }); shots.push([P.indexOf(n) * 1000 + i, f]); };
    if (!process.env.SKIP0) await shot(0);
    const pt = ([x, y]) => [{ x: x * W, y: y * H }];
    for (const [i, s] of S.entries()) {
      /* A thumb laid down anew at every place: drawn along, it would turn the stones or scroll the page. */
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(s) });
      await p.waitForTimeout(1500);
      await shot(i + 1);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await p.waitForTimeout(1200);
    }
    await p.close();
  };
  const queue = [...P];
  await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await run(queue.shift()); }));
  await b.close();
  shots.sort((a, b) => a[0] - b[0]);
  execFileSync("python3", ["-c", `
import sys
from PIL import Image
f=sys.argv[3:]; c=int(sys.argv[2]); a=[Image.open(x).convert('RGB') for x in f]; w,h=a[0].size
o=Image.new('RGB',(c*(w+8)-8,((len(a)+c-1)//c)*(h+8)-8),(255,255,255)); [o.paste(x,((i%c)*(w+8),(i//c)*(h+8))) for i,x in enumerate(a)]; o.save(sys.argv[1],quality=88); print(o.size)
`, `${out}.jpg`, String(+process.env.COLS || S.length + 1), ...shots.map((s) => s[1])], { stdio: "inherit" });
  shots.forEach(([, f]) => require("fs").unlinkSync(f));
  console.log(errors.length ? errors.join("\n") : "no errors");
})();
