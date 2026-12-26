/* node r6/strips.cjs <out.jpg> <w>x<h> <handle,…> [taps 0|1] [port] : the three strips, as they come and after one piece was put on */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handles, taps = "0", port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const jobs = handles.split(",").map((n, i) => [n, i]);
const shots = [];
const bad = [];
const one = async (b, n, i) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => bad.push(n + ": " + e.message));
  await p.goto(`http://127.0.0.1:${port}/#${n}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(600);
  await p.evaluate(() => scrollTo({ top: 1.66 * innerHeight, behavior: "instant" }));
  await p.waitForTimeout(1300);
  for (let k = 0; k < +taps; k++) {
    const el = (await p.$$(".cl-slide[data-now]:not([data-on]) .cl-take"))[0];
    const r = await el.boundingBox();
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    await p.waitForTimeout(1300);
  }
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
  await Promise.all([worker(b), worker(b), worker(b)]);
  await b.close();
  shots.sort();
  execFileSync("python3", ["r6/sheet.py", out, ...shots], { stdio: "inherit" });
  console.log(bad.length ? "BAD " + bad.join(" | ") : "no errors");
};
main();
