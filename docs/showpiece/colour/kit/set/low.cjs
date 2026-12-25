/* node set/low.cjs <out.jpg> <port> <w>x<h> <handle,…>   everything below the film, screen by screen */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, port, size, handles] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const bad = [];
  const rows = await Promise.all(handles.split(",").map(async (n, k) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    p.on("pageerror", (e) => bad.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/#${n}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(900);
    const top = await p.evaluate(() => { const e = document.querySelector(".cl-story") || document.querySelector(".cl-film")?.nextElementSibling; return e ? e.getBoundingClientRect().top + scrollY : 0; });
    const end = await p.evaluate(() => document.documentElement.scrollHeight);
    const f = [];
    let y = Math.max(0, top - h * 0.55);
    const step = h - 130;
    for (let i = 0; y < end - 60 && i < 14; i++) {
      await p.evaluate((v) => scrollTo(0, v), y);
      await p.waitForTimeout(750);
      const name = `${out}-${k}${String(i).padStart(2, "0")}.png`;
      await p.screenshot({ path: name });
      f.push(name);
      if (y >= end - h - 2) break;
      y = Math.min(end - h, y + step);
    }
    console.log(n, "story starts", Math.round(top), "page", end, "screens", f.length, "wide", await p.evaluate(() => document.documentElement.scrollWidth));
    return f;
  }));
  await b.close();
  execFileSync("python3", ["-c", `
import sys
from PIL import Image
o=sys.argv[1]; rows=[r.split(',') for r in sys.argv[2:]]; R=[[Image.open(x).convert('RGB') for x in r] for r in rows]
W=max(sum(p.width+14 for p in r) for r in R); H=sum(r[0].height+14 for r in R); s=Image.new('RGB',(W,H),'#d0d'); y=0
for r in R:
    x=0
    for p in r: s.paste(p,(x,y)); x+=p.width+14
    y+=r[0].height+14
s.thumbnail((2450,2450)); s.save(o,quality=88); print(s.size)`, out, ...rows.map((r) => r.join(","))], { stdio: "inherit" });
  console.log(bad.length ? "BAD " + bad.slice(0, 3).join(" | ") : "no errors");
})();
