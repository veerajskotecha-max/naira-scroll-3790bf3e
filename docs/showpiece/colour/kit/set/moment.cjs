/* node set/moment.cjs <out prefix> <w> <h> <handle> [port] : the third pick, picture by picture, then the tray for each place.
   Time is stopped by hand (the browser's own clock for animations), so a slow computer shows the same as a fast phone. */
const { chromium } = require("playwright");
(async () => {
  const [out, w, h, handle, port = "4813"] = process.argv.slice(2);
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(e.message));
  p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  p.on("response", (r) => r.status() >= 400 && bad.push(r.status() + " " + r.url()));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForTimeout(1200);
  await p.evaluate(() => {
    const s = document.querySelector(".cl-scene");
    scrollTo(0, s.offsetTop + 1.75 * innerHeight);
  });
  await p.waitForTimeout(1500);
  const shots = [];
  const shot = async (n) => {
    const f = `${out}-${String(shots.length).padStart(2, "0")}-${n}.jpg`;
    await p.screenshot({ path: f, type: "jpeg", quality: 88 });
    shots.push(f);
  };
  const tapOn = async (el) => {
    const r = await el.boundingBox();
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  };
  const take = async () => tapOn((await p.$$(".cl-slide[data-now]:not([data-on]) .cl-slide__take"))[0]);
  await shot("strips");
  await take();
  await p.waitForTimeout(1100);
  await shot("two");
  await take();
  await p.waitForFunction(() => document.querySelectorAll(".cl-worn__sheet").length > 0, null, { timeout: 8000 });
  const hold = (t) =>
    p.evaluate((t) => {
      document.getAnimations().forEach((a) => {
        /* Only what is hers stands still: the figures roll on to their end. */
        if (!a.effect?.target?.closest?.(".cl-worn")) return;
        a.pause();
        a.currentTime = t;
      });
    }, t);
  for (const t of [30, 180, 330, 480, 640, 800]) {
    await hold(t);
    await p.waitForTimeout(60);
    await shot("at" + t);
  }
  await p.evaluate(() => document.getAnimations().forEach((a) => a.play()));
  await p.waitForSelector(".cl-worn[data-still]", { timeout: 8000 });
  await p.waitForTimeout(1000);
  await shot("whole");
  const tab = async (i) => {
    const el = (await p.$$(".cl-worn__foot button"))[i];
    if (await el.isDisabled()) return false;
    await tapOn(el);
    await p.waitForTimeout(650);
    return true;
  };
  for (const [i, n] of [[0, "ear"], [1, "neck"], [2, "wrist"]]) {
    if (!(await tab(i))) continue;
    await shot(n + "-open");
    await tapOn((await p.$$(".cl-worn__rail button"))[3]);
    await p.waitForTimeout(1400);
    await shot(n + "-other");
  }
  console.log(shots.length, "pictures", bad.length ? "BAD " + [...new Set(bad)].slice(0, 5).join(" | ") : "no errors");
  await b.close();
})();
