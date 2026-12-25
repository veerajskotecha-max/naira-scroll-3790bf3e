/* node set/bagrun.cjs <out prefix> <w> <h> <handle> [port] : from the set picture into the bag, picture by picture, then a fourth and fifth piece, the chain's moment, the foot of the bag with a pincode. */
const { chromium } = require("playwright");
(async () => {
  const [out, w, h, handle, port = "4813"] = process.argv.slice(2);
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(e.message));
  p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForTimeout(1200);
  await p.evaluate(() => scrollTo(0, document.querySelector(".cl-scene").offsetTop + 1.75 * innerHeight));
  await p.waitForTimeout(1500);
  let n = 0;
  const shot = async (name) => p.screenshot({ path: `${out}-${String(n++).padStart(2, "0")}-${name}.jpg`, type: "jpeg", quality: 88 });
  const tapOn = async (el) => {
    const r = await el.boundingBox();
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  };
  const take = async () => tapOn((await p.$$(".cl-slide[data-now]:not([data-on]) .cl-slide__take"))[0]);
  await take();
  await p.waitForTimeout(900);
  await take();
  await p.waitForSelector(".cl-worn[data-still]", { timeout: 8000 });
  await p.waitForTimeout(900);
  const hold = (t) =>
    p.evaluate((t) => {
      document.getAnimations().forEach((a) => {
        if (!a.effect?.target?.closest?.(".cl-bag")) return;
        a.pause();
        a.currentTime = t;
      });
    }, t);
  await tapOn(await p.$(".cl-dock .cl-buy"));
  await p.waitForSelector(".cl-bag");
  for (const t of [40, 200, 360, 520, 700]) {
    await hold(t);
    await p.waitForTimeout(60);
    await shot("open" + t);
  }
  await p.evaluate(() => document.getAnimations().forEach((a) => a.play()));
  await p.waitForTimeout(1300);
  await shot("bag");
  const foot = () => p.evaluate(() => { const s = document.querySelector(".cl-bag__scroll"); s.scrollTo(0, s.scrollHeight); });
  await foot();
  await p.waitForTimeout(300);
  await shot("foot");
  const add = async () => {
    await p.evaluate(() => document.querySelector(".cl-ideas button").scrollIntoView({ block: "center" }));
    await p.waitForTimeout(400);
    await tapOn(await p.$(".cl-ideas button"));
  };
  /* Pieces go in one after the other until the chain is hers. */
  for (let i = 0; i < 4; i++) {
    const was = await p.evaluate(() => document.querySelector(".cl-gift__won")?.getAttribute("aria-hidden") === null);
    if (was) break;
    await add();
    for (const [t, name] of [[500, "added"], [900, "later"], [700, "wide"]]) {
      await p.waitForTimeout(t);
      await shot(`${name}${i}`);
    }
    await p.waitForTimeout(1900);
  }
  await shot("chain");
  await foot();
  await p.waitForTimeout(300);
  await p.fill(".cl-bag .cl-pin input", "400001");
  await p.waitForTimeout(400);
  await shot("pin");
  console.log(n, "pictures", bad.length ? "BAD " + [...new Set(bad)].slice(0, 5).join(" | ") : "no errors");
  await b.close();
})();
