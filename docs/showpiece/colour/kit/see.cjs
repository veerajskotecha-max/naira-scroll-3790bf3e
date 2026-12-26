/* node see.cjs <out> <w> <h> <handle,handle,…> <screen,screen,…>   a picture of every piece at every point of the scroll (in screens), side by side */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, w, h, handles, at = "0"] = process.argv.slice(2);
const [W, H] = [+w, +h];
const S = at.split(",").map(Number), P = handles.split(",");
const K = +process.env.K || 1;
(async () => {
  const b = await chromium.launch({ args: process.env.PLAIN ? [] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: K, isMobile: true, hasTouch: true });
  /* NOGL=1: a phone whose browser gives no drawing chip at all. */
  if (process.env.NOGL) await c.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...o) { return /webgl/.test(k) ? null : g.call(this, k, ...o); }; });
  /* FULL=1: the clock of the page never runs faster than a good phone draws, so it keeps every dot although this computer has no drawing chip. */
  if (process.env.FULL) await c.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); let last = 0, now = 0; window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { now += Math.min(16.7, last ? t - last : 16.7); last = t; } f(now); }); });
  const shots = [];
  const errors = [];
  const run = async (n) => {
    const p = await c.newPage();
    p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
    p.on("console", (m) => m.type() === "error" && !/net::ERR|Failed to load/.test(m.text()) && errors.push(`${n}: ${m.text().slice(0, 200)}`));
    await p.goto(`${process.env.URL || "http://127.0.0.1:4811/"}#${n}`, { waitUntil: "load" });
    await p.waitForSelector(".cl-stage[data-awake]", { timeout: 8000 }).catch(() => errors.push(`${n}: did not wake`));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(2100);
    for (const s of S) {
      await p.evaluate((s) => window.scrollTo(0, s * innerHeight), s);
      await p.waitForTimeout(process.env.FULL ? 2600 : s ? 650 : 100);
      const f = `${out}-${n}-${s}.png`;
      await p.screenshot({ path: f });
      shots.push([P.indexOf(n) * 1000 + S.indexOf(s), f]);
    }
    await p.close();
  };
  const queue = [...P];
  await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await run(queue.shift()); }));
  await b.close();
  shots.sort((a, b) => a[0] - b[0]);
  const cols = +process.env.COLS || (S.length > 1 ? S.length : Math.min(P.length, 7));
  execFileSync("python3", ["-c", `
import sys
from PIL import Image
f=sys.argv[3:]; c=int(sys.argv[2]); a=[Image.open(x).convert('RGB') for x in f]; w,h=a[0].size
o=Image.new('RGB',(c*(w+8)-8,((len(a)+c-1)//c)*(h+8)-8),(255,255,255)); [o.paste(x,((i%c)*(w+8),(i//c)*(h+8))) for i,x in enumerate(a)]; o.save(sys.argv[1],quality=88); print(o.size)
`, `${out}.jpg`, String(cols), ...shots.map((s) => s[1])], { stdio: "inherit" });
  shots.forEach(([, f]) => process.env.KEEP || require("fs").unlinkSync(f));
  console.log(errors.length ? errors.join("\n") : "no errors");
})();
