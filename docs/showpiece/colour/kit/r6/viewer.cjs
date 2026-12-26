/* node r6/viewer.cjs <out.jpg> <w>x<h> <handle:photo number,…> [port] : the photo viewer opened on that photo, as it opens and after a tap */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, list, port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const jobs = list.split(",").map((s, i) => [...s.split(":"), i]);
const shots = [];
const bad = [];
const one = async (b, n, k, i) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => bad.push(n + ": " + e.message));
  await p.goto(`http://127.0.0.1:${port}/#${n}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    const e = document.querySelector(".cl-know__row");
    scrollTo({ top: e.getBoundingClientRect().top + scrollY - 100, behavior: "instant" });
  });
  await p.waitForTimeout(900);
  await p.locator(".cl-know__row").first().tap();
  await p.waitForTimeout(900);
  for (let j = 0; j < +k; j++) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(700); }
  await p.waitForTimeout(700);
  const file = (m) => {
    const x = `${out}-${String(i).padStart(2, "0")}${m}.png`;
    shots.push(x);
    return x;
  };
  await p.screenshot({ path: file(0) });
  await p.touchscreen.tap(w / 2, h / 2);
  await p.waitForTimeout(900);
  await p.screenshot({ path: file(1) });
  await c.close();
};
const worker = async (b) => {
  while (jobs.length) {
    const [n, k, i] = jobs.shift();
    await one(b, n, k, i);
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
