/* node set/some.cjs <out.jpg> <port> "<w>x<h>,…" <handle,…> [screens]   some pages on some screens, side by side */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, port, sizes, handles, at = "0"] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const jobs = [];
  sizes.split(",").forEach((s, i) => handles.split(",").forEach((n, k) => at.split(",").forEach((y, m) => jobs.push([i, k, m, s.split("x").map(Number), n, +y]))));
  const shots = [];
  const bad = [];
  await Promise.all([0, 1, 2].map(async () => {
    while (jobs.length) {
      const [i, k, m, [w, h], n, y] = jobs.shift();
      const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
      const p = await c.newPage();
      p.on("pageerror", (e) => bad.push(e.message));
      await p.goto(`http://127.0.0.1:${port}/#${n}`);
      await p.waitForSelector(".cl-stage[data-awake]");
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(2300);
      if (y) {
        await p.evaluate((v) => scrollTo(0, v * innerHeight), y);
        await p.waitForTimeout(900);
      }
      const f = `${out}-${i}${String(k).padStart(2, "0")}${m}.png`;
      await p.screenshot({ path: f });
      shots.push(f);
      await c.close();
    }
  }));
  await b.close();
  shots.sort();
  execFileSync("python3", ["-c", `
import sys
from PIL import Image
o=sys.argv[1]; f=sys.argv[2:]; a=[Image.open(x).convert('RGB') for x in f]; rows={}
for x,p in zip(f,a): rows.setdefault(x.rsplit('-',1)[1][0],[]).append(p)
R=list(rows.values()); W=max(sum(p.width+12 for p in r) for r in R); H=sum(max(p.height for p in r)+12 for r in R)
s=Image.new('RGB',(W,H),'#fff'); y=0
for r in R:
    x=0
    for p in r: s.paste(p,(x,y)); x+=p.width+12
    y+=max(p.height for p in r)+12
s.thumbnail((2400,2400)); s.save(o,quality=88); print(s.size)`, out, ...shots], { stdio: "inherit" });
  console.log(bad.length ? "BAD " + bad.slice(0, 3).join(" | ") : "no errors");
})();
