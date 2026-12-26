/* node r6/part.cjs <out.jpg> <w>x<h> <selector> <share of the screen its top stands at> <handles|all> [columns] [port] : one section of every page */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, sel, share, handles, cols = "7", port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const all = require("../app2/src/colour.json").filter((p) => p.photos).map((p) => p.handle);
const jobs = (handles === "all" ? all : handles.split(",")).map((n, i) => [n, i]);
const shots = [];
const bad = [];
const one = async (b, n, i) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DPR ?? 1.5), isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => bad.push(n + ": " + e.message));
  await p.goto(`http://127.0.0.1:${port}/#${n}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(500);
  const to = () => p.evaluate(([s, k]) => { const e = document.querySelector(s); if (!e) return false; scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * k, behavior: "instant" }); return true; }, [sel, +share]);
  if (!(await to())) { bad.push(n + ": none"); return c.close(); }
  await p.waitForTimeout(700);
  await to();
  await p.waitForTimeout(+(process.env.WAIT ?? 900));
  const f = `${out}-${String(i).padStart(2, "0")}.png`;
  await p.screenshot({ path: f });
  shots.push(f);
  await c.close();
};
const worker = async (b) => {
  while (jobs.length) {
    const [n, i] = jobs.shift();
    await one(b, n, i);
  }
};
const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await Promise.all([worker(b), worker(b), worker(b), worker(b)]);
  await b.close();
  shots.sort();
  execFileSync("python3", ["-c", `
import sys
sys.path.insert(0,'py')
from PIL import Image
o,c=sys.argv[1],int(sys.argv[2]); I=[Image.open(f).convert('RGB') for f in sys.argv[3:]]; w,h=I[0].size; g=12; r=(len(I)+c-1)//c
s=Image.new('RGB',(c*(w+g)-g,r*(h+g)-g),'#d0d')
for i,im in enumerate(I): s.paste(im,((i%c)*(w+g),(i//c)*(h+g)))
s.thumbnail((2360,2360)); s.save(o,quality=88); print(s.size)`, out, cols, ...shots], { stdio: "inherit" });
  console.log(bad.length ? "BAD " + bad.join(" | ") : "no errors");
};
main();
